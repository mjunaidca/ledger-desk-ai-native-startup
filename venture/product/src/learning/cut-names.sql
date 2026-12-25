-- Step 43, the value test of 25 December 2026: a bank that cuts a name short ("LUMB" for "LUMBER") made one supplier look like
-- two. A lesson missed its line, and, worse, a reviewer's new answer on a short name did not stop the old lesson.
--
-- Two words of letters now count as one when either starts with the other and both have four letters or more. At least one of
-- the lesson's words must still be there in full, so a short word alone never names a supplier. src/learning/words.ts holds the
-- same rule. Every check in schema.sql uses this one function: the evidence, the opposite, and what still stands.
CREATE OR REPLACE FUNCTION lesson_matches(p_words text, p_match text[]) RETURNS boolean LANGUAGE sql IMMUTABLE AS $$
  SELECT cardinality(p_match) > 0 AND has && p_match AND NOT EXISTS (
    SELECT 1 FROM unnest(p_match) m WHERE NOT EXISTS (
      SELECT 1 FROM unnest(has) h WHERE h = m OR (h ~ '^[a-z]{4,}$' AND m ~ '^[a-z]{4,}$' AND (starts_with(h, m) OR starts_with(m, h)))))
  FROM (SELECT regexp_split_to_array(translate(regexp_replace(p_words, '\[(ACCOUNT_NUMBER|PRIVATE_ADDRESS|PRIVATE_DATE|PRIVATE_EMAIL|PRIVATE_PERSON|PRIVATE_PHONE|PRIVATE_URL|SECRET)\]', ' ', 'g'), 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', 'abcdefghijklmnopqrstuvwxyz'), '[^a-z0-9]+') AS has) line
$$;

-- Assumed by Claude:
-- - Four letters: three would make "car" and "card" one word. Not checked on a real bank's lines.
