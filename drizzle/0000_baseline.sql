-- Baseline: no tables yet. expo-sqlite fails on an empty (comment-only) statement, so the
-- migration carries a query that returns no rows instead.
SELECT 1 WHERE 0;
