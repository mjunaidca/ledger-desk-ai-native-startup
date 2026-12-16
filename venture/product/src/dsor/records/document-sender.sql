-- Step 24 (F-20): who sent a document, so the reviewer sees it beside the entry made from it. The member the door
-- checked when it arrived, never a name from the document. Empty for documents kept before this was added.
ALTER TABLE door_documents ADD COLUMN sent_by text;
