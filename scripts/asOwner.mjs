#!/usr/bin/env node
import { spawnSync } from "node:child_process";

const OWNER = "MaxKibets";
const USAGE =
  "usage: node scripts/asOwner.mjs git|gh <args...>\n       node scripts/asOwner.mjs --check";

const GIT_OPTIONS_WITH_VALUE = new Set([
  "-C",
  "-c",
  "--git-dir",
  "--work-tree",
  "--namespace",
  "--config-env",
]);
const GIT_REMOTE_COMMANDS = new Set([
  "fetch",
  "pull",
  "push",
  "ls-remote",
  "clone",
]);
const PUSH_BANNED_LONG = [
  "--force",
  "--force-with-lease",
  "--force-if-includes",
  "--mirror",
  "--delete",
  "--prune",
];
const PUSH_BANNED_SHORT = /^-[a-zA-Z0-9]*[fd]/;
const PUSH_DELETE_FLAGS = new Set(["--delete", "-d"]);
const GH_BANNED = new Set(["pr merge", "repo delete"]);

function gitSubcommand(args) {
  for (let index = 0; index < args.length; index++) {
    const arg = args[index];
    if (!arg.startsWith("-")) {
      return {
        name: arg,
        head: args.slice(0, index + 1),
        rest: args.slice(index + 1),
      };
    }
    if (GIT_OPTIONS_WITH_VALUE.has(arg)) {
      index++;
    }
  }
  return { name: undefined, head: args, rest: [] };
}

// `-R/--repo` is the only flag gh takes between a group and its subcommand.
function ghSubcommand(args) {
  const words = [];
  for (let index = 0; index < args.length && words.length < 2; index++) {
    if (args[index] === "-R" || args[index] === "--repo") {
      index++;
    } else if (!args[index].startsWith("-")) {
      words.push(args[index]);
    }
  }
  return words.join(" ");
}

// git accepts any unambiguous prefix of a long option: `--mirr` is `--mirror`.
function isBannedPushArg(arg) {
  if (arg.startsWith("--")) {
    const name = arg.split("=")[0];
    return name.length > 2 && PUSH_BANNED_LONG.some((b) => b.startsWith(name));
  }
  return PUSH_BANNED_SHORT.test(arg) || /^[+:]/.test(arg);
}

// Pinned to refs/heads/: an unqualified name would delete a remote tag of that name.
function deletableBranch(ref) {
  const name = ref.replace(/^refs\/heads\//, "");
  const plain =
    /^\w[\w./-]*$/.test(name) &&
    !/\.\.|\/\/|\/$/.test(name) &&
    !/^(main|head)$/i.test(name) &&
    !name.startsWith("refs/");
  return plain ? `refs/heads/${name}` : undefined;
}

// Options are never read as taking a value, so every positional git could
// read as a refspec is checked; the first is the remote.
function checkPush(rest) {
  const dashDash = rest.indexOf("--");
  const options = dashDash === -1 ? rest : rest.slice(0, dashDash);
  const deleting = options.some((arg) => PUSH_DELETE_FLAGS.has(arg));
  const refused = [];
  let remoteSeen = false;
  const pushArgs = rest.map((arg, index) => {
    const isOption = dashDash === -1 || index <= dashDash;
    if (isOption && (arg === "--" || PUSH_DELETE_FLAGS.has(arg))) {
      return arg;
    }
    if (isOption && arg.startsWith("-")) {
      if (isBannedPushArg(arg)) refused.push(arg);
      return arg;
    }
    if (!remoteSeen || !(deleting || arg.startsWith(":"))) {
      remoteSeen = true;
      if (/^[+:]/.test(arg)) refused.push(arg);
      return arg;
    }
    const branch = deletableBranch(deleting ? arg : arg.slice(1));
    if (!branch) refused.push(arg);
    return deleting ? branch : `:${branch}`;
  });
  return { refused, pushArgs };
}

function classify(tool, args) {
  if (tool === "git") {
    const { name, head, rest } = gitSubcommand(args);
    const { refused, pushArgs } =
      name === "push" ? checkPush(rest) : { refused: [], pushArgs: rest };
    return {
      refusal:
        refused.length > 0
          ? `git push ${refused.join(" ")} is refused: never force-push, and delete only branches other than main`
          : undefined,
      args: [...head, ...pushArgs],
      remote: GIT_REMOTE_COMMANDS.has(name),
      verifyLogin: name === "push",
    };
  }
  const command = ghSubcommand(args);
  return {
    refusal: GH_BANNED.has(command)
      ? `gh ${command} is refused: the owner does that by hand`
      : undefined,
    args,
    remote: false,
    verifyLogin: command === "pr create",
  };
}

function fail(message) {
  console.error(`asOwner: ${message}`);
  process.exit(1);
}

function capture(command, args, env) {
  const result = spawnSync(command, args, { encoding: "utf8", env });
  if (result.status !== 0) {
    fail(
      `${command} ${args.join(" ")} failed: ${result.error?.message ?? result.stderr.trim()}`,
    );
  }
  return result.stdout.trim();
}

function ownerEnv() {
  const env = { ...process.env };
  delete env.GH_TOKEN;
  delete env.GITHUB_TOKEN;
  const token = capture("gh", ["auth", "token", "--user", OWNER], env);
  if (token === "") {
    fail(`gh has no token for ${OWNER}; run: gh auth login`);
  }
  return { ...env, GH_TOKEN: token };
}

function login(env) {
  return capture("gh", ["api", "user", "--jq", ".login"], env);
}

const [tool, ...args] = process.argv.slice(2);

if (tool === "--check" && args.length === 0) {
  const resolved = login(ownerEnv());
  console.log(resolved);
  process.exit(resolved === OWNER ? 0 : 1);
}
if (tool !== "git" && tool !== "gh") {
  fail(USAGE);
}

const plan = classify(tool, args);
if (plan.refusal) {
  fail(plan.refusal);
}

const env = ownerEnv();
if (plan.verifyLogin) {
  const resolved = login(env);
  if (resolved !== OWNER) {
    fail(
      `the ${OWNER} token resolves to "${resolved}"; nothing was run. Owner: check gh auth status.`,
    );
  }
}

const childArgs = plan.remote
  ? [
      "-c",
      "credential.helper=",
      "-c",
      "credential.helper=!gh auth git-credential",
      ...plan.args,
    ]
  : plan.args;
const child = spawnSync(tool, childArgs, { stdio: "inherit", env });
if (child.error) {
  fail(`${tool} did not start: ${child.error.message}`);
}
process.exit(child.status ?? 1);
