-- Two made-up shops. No real business, person or customer data.
DELETE FROM notes;
INSERT INTO notes (company_id, body) VALUES
  ('shop-a', 'Shop A (made up): paid supplier invoice, $120.00'),
  ('shop-a', 'Shop A (made up): card sales on Monday, $310.50'),
  ('shop-b', 'Shop B (made up): rent for December, $900.00'),
  ('shop-b', 'Shop B (made up): cash sales on Monday, $95.25');
