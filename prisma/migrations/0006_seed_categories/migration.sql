-- Seed catalog categories (idempotent)
INSERT INTO Category (id, slug, nameEn, nameNy, descEn, sortOrder, active, createdAt, updatedAt)
SELECT 'cat_stationery', 'stationery-office', 'Stationery & Office', 'Zolemba ndi Ofesi', 'Everyday office and school stationery.', 1, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM Category WHERE slug = 'stationery-office');

INSERT INTO Category (id, slug, nameEn, nameNy, descEn, sortOrder, active, createdAt, updatedAt)
SELECT 'cat_printing', 'printing-services', 'Printing Services', 'Ntchito Zaprinta', 'Photocopying, typing, graphic design and document printing.', 2, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM Category WHERE slug = 'printing-services');

INSERT INTO Category (id, slug, nameEn, nameNy, descEn, sortOrder, active, createdAt, updatedAt)
SELECT 'cat_custom', 'custom-printing', 'Custom Printing', 'Kusindikiza Kwapadera', 'Banners, business cards, branded materials and promotional products.', 3, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM Category WHERE slug = 'custom-printing');

INSERT INTO Category (id, slug, nameEn, nameNy, descEn, sortOrder, active, createdAt, updatedAt)
SELECT 'cat_bulk', 'bulk-wholesale', 'Bulk & Wholesale', 'Zambiri Zogulitsa', 'Bulk quantities with wholesale price lists and quantity breaks.', 4, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM Category WHERE slug = 'bulk-wholesale');

INSERT INTO Category (id, slug, nameEn, nameNy, descEn, sortOrder, active, createdAt, updatedAt)
SELECT 'cat_school', 'school-supplies', 'School Supplies', 'Zofunikira Kusukulu', 'Class record books, scheme pads, exercise books and school stationery.', 5, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM Category WHERE slug = 'school-supplies');

INSERT INTO Category (id, slug, nameEn, nameNy, descEn, sortOrder, active, createdAt, updatedAt)
SELECT 'cat_books', 'books', 'Books & Printing Supplies', 'Mabuku ndi Zofunikira Zaprinta', 'General books and printing supplies.', 6, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM Category WHERE slug = 'books');

-- Map existing print products to custom printing / stationery categories
UPDATE Product SET categoryId = (SELECT id FROM Category WHERE slug = 'custom-printing')
WHERE slug IN ('business-cards', 'flyers', 'brochures', 'posters', 'event-cards') AND categoryId IS NULL;

UPDATE Product SET categoryId = (SELECT id FROM Category WHERE slug = 'stationery-office')
WHERE slug IN ('letterheads') AND categoryId IS NULL;
