-- Sample data. Image paths live here (and in the admin), never in the UI code.
SET NAMES utf8mb4;

INSERT INTO categories (id, name, slug, image_path, sort_order) VALUES
(1,'Electronics','electronics','/images/categories/electronics.svg',1),
(2,'Fashion','fashion','/images/categories/fashion.svg',2),
(3,'Home & Living','home-and-living','/images/categories/home-and-living.svg',3),
(4,'Beauty','beauty','/images/categories/beauty.svg',4),
(5,'Baby & Kids','baby-and-kids','/images/categories/baby-and-kids.svg',5),
(6,'Sports','sports','/images/categories/sports.svg',6),
(7,'Books','books','/images/categories/books.svg',7),
(8,'Groceries','groceries','/images/categories/groceries.svg',8);

INSERT INTO products (id, category_id, name, slug, description, price, discount_percent, stock, is_trending, is_featured, sold_count, created_at) VALUES
(1,1,'Nova X5 Smartphone','nova-x5-smartphone','6.5-inch display, 128 GB storage and a long-lasting 5000 mAh battery.',32990,10,25,1,1,40,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 24 DAY)),
(2,1,'AeroBook 14 Laptop','aerobook-14-laptop','Slim 14-inch laptop with 16 GB memory and a 512 GB solid-state drive.',78500,8,12,1,0,18,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 23 DAY)),
(3,1,'Studio Wireless Headphones','studio-wireless-headphones','Over-ear Bluetooth headphones with soft cushions and 30 hours of playback.',4990,20,40,1,1,86,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 22 DAY)),
(4,2,'Everyday Cotton Shirt','everyday-cotton-shirt','Breathable cotton shirt with a relaxed fit, made for warm weather.',1450,15,60,1,0,70,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 21 DAY)),
(5,2,'Urban Court Sneakers','urban-court-sneakers','Clean low-top sneakers with a cushioned sole.',3200,0,35,1,1,55,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 20 DAY)),
(6,2,'Heritage Tote Bag','heritage-tote-bag','Roomy tote with a structured base and an inner zip pocket.',2100,10,28,0,1,31,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 19 DAY)),
(7,3,'Forest Accent Chair','forest-accent-chair','Upholstered accent chair on solid wooden legs.',11900,12,9,0,1,14,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 18 DAY)),
(8,3,'Linen Table Lamp','linen-table-lamp','Warm, diffused light from a natural linen shade.',2350,0,22,1,0,27,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 17 DAY)),
(9,3,'Terracotta Vase','terracotta-vase','Hand-finished terracotta vase for fresh or dried stems.',890,5,50,0,0,33,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 16 DAY)),
(10,4,'Vitamin C Face Serum','vitamin-c-face-serum','Lightweight daily serum for a brighter-looking complexion. 30 ml.',1250,18,75,1,0,92,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 15 DAY)),
(11,4,'Daily Hydrating Cream','daily-hydrating-cream','Fragrance-free moisturiser for everyday use. 50 g.',980,0,64,0,0,48,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 14 DAY)),
(12,4,'Velvet Matte Lipstick','velvet-matte-lipstick','Rich colour with a comfortable matte finish.',650,10,5,0,0,61,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 13 DAY)),
(13,5,'Wooden Building Blocks','wooden-building-blocks','Chunky painted blocks for ages 2 and up.',1150,0,30,0,1,26,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 12 DAY)),
(14,5,'Cuddle Teddy Bear','cuddle-teddy-bear','Soft, huggable bear. Surface washable.',1390,15,20,1,0,38,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 11 DAY)),
(15,5,'Kids Water Bottle','kids-water-bottle','Leak-resistant bottle with an easy flip straw.',550,0,0,0,0,44,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 10 DAY)),
(16,6,'Match Football Size 5','match-football-size-5','Machine-stitched football for grass and turf.',1600,10,45,1,0,52,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 9 DAY)),
(17,6,'Carbon Badminton Racket','carbon-badminton-racket','Light carbon-frame racket with a comfortable grip.',2800,12,18,0,0,23,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 8 DAY)),
(18,6,'Grip Yoga Mat','grip-yoga-mat','6 mm non-slip mat with carry strap.',1200,0,38,0,1,29,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 7 DAY)),
(19,7,'The Quiet River (Novel)','the-quiet-river-novel','A sample novel entry for demonstrating the bookstore.',450,0,80,0,0,35,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 6 DAY)),
(20,7,'Home Kitchen Cookbook','home-kitchen-cookbook','A sample cookbook entry with everyday recipes.',720,10,34,0,0,19,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 5 DAY)),
(21,7,'Hardcover Notebook Set','hardcover-notebook-set','Ruled hardcover notebook with a pen.',390,0,100,0,0,57,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 4 DAY)),
(22,8,'Premium Aromatic Rice 5 kg','premium-aromatic-rice-5-kg','Fragrant short-grain rice for polao and special meals.',920,5,55,0,0,66,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 3 DAY)),
(23,8,'Natural Honey 500 g','natural-honey-500-g','Golden honey in a reusable glass jar.',620,0,42,1,0,49,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 2 DAY)),
(24,8,'Garden Green Tea','garden-green-tea','Loose-leaf green tea. 100 g tin.',340,10,70,0,0,41,DATE_SUB(UTC_TIMESTAMP(), INTERVAL 1 DAY));

INSERT INTO product_images (product_id, path, sort_order) VALUES
(1,'/images/products/electronics/nova-x5-smartphone-1.svg',0),
(1,'/images/products/electronics/nova-x5-smartphone-2.svg',1),
(2,'/images/products/electronics/aerobook-14-laptop-1.svg',0),
(2,'/images/products/electronics/aerobook-14-laptop-2.svg',1),
(3,'/images/products/electronics/studio-wireless-headphones-1.svg',0),
(3,'/images/products/electronics/studio-wireless-headphones-2.svg',1),
(4,'/images/products/fashion/everyday-cotton-shirt-1.svg',0),
(4,'/images/products/fashion/everyday-cotton-shirt-2.svg',1),
(5,'/images/products/fashion/urban-court-sneakers-1.svg',0),
(5,'/images/products/fashion/urban-court-sneakers-2.svg',1),
(6,'/images/products/fashion/heritage-tote-bag-1.svg',0),
(6,'/images/products/fashion/heritage-tote-bag-2.svg',1),
(7,'/images/products/home/forest-accent-chair-1.svg',0),
(7,'/images/products/home/forest-accent-chair-2.svg',1),
(8,'/images/products/home/linen-table-lamp-1.svg',0),
(8,'/images/products/home/linen-table-lamp-2.svg',1),
(9,'/images/products/home/terracotta-vase-1.svg',0),
(9,'/images/products/home/terracotta-vase-2.svg',1),
(10,'/images/products/beauty/vitamin-c-face-serum-1.svg',0),
(10,'/images/products/beauty/vitamin-c-face-serum-2.svg',1),
(11,'/images/products/beauty/daily-hydrating-cream-1.svg',0),
(11,'/images/products/beauty/daily-hydrating-cream-2.svg',1),
(12,'/images/products/beauty/velvet-matte-lipstick-1.svg',0),
(12,'/images/products/beauty/velvet-matte-lipstick-2.svg',1),
(13,'/images/products/baby-kids/wooden-building-blocks-1.svg',0),
(13,'/images/products/baby-kids/wooden-building-blocks-2.svg',1),
(14,'/images/products/baby-kids/cuddle-teddy-bear-1.svg',0),
(14,'/images/products/baby-kids/cuddle-teddy-bear-2.svg',1),
(15,'/images/products/baby-kids/kids-water-bottle-1.svg',0),
(15,'/images/products/baby-kids/kids-water-bottle-2.svg',1),
(16,'/images/products/sports/match-football-size-5-1.svg',0),
(16,'/images/products/sports/match-football-size-5-2.svg',1),
(17,'/images/products/sports/carbon-badminton-racket-1.svg',0),
(17,'/images/products/sports/carbon-badminton-racket-2.svg',1),
(18,'/images/products/sports/grip-yoga-mat-1.svg',0),
(18,'/images/products/sports/grip-yoga-mat-2.svg',1),
(19,'/images/products/books/the-quiet-river-novel-1.svg',0),
(19,'/images/products/books/the-quiet-river-novel-2.svg',1),
(20,'/images/products/books/home-kitchen-cookbook-1.svg',0),
(20,'/images/products/books/home-kitchen-cookbook-2.svg',1),
(21,'/images/products/books/hardcover-notebook-set-1.svg',0),
(21,'/images/products/books/hardcover-notebook-set-2.svg',1),
(22,'/images/products/groceries/premium-aromatic-rice-5-kg-1.svg',0),
(22,'/images/products/groceries/premium-aromatic-rice-5-kg-2.svg',1),
(23,'/images/products/groceries/natural-honey-500-g-1.svg',0),
(23,'/images/products/groceries/natural-honey-500-g-2.svg',1),
(24,'/images/products/groceries/garden-green-tea-1.svg',0),
(24,'/images/products/groceries/garden-green-tea-2.svg',1);

INSERT INTO banners (slot, title, subtitle, link, image_path) VALUES
('hero','Everything You Love, All in One Place.','Thoughtfully chosen electronics, fashion, home goods and more, delivered across Bangladesh.','/pages/products.html','/images/hero/hero-lifestyle.svg'),
('deal','Deal of the Day','Our biggest discount right now.','/pages/products.html?deals=1','/images/banners/deal-of-the-day.svg'),
('arrivals','New Arrivals','Fresh additions across every aisle.','/pages/products.html?sort=newest','/images/banners/new-arrivals.svg'),
('offers','Exclusive Offers','Save on selected favourites.','/pages/products.html?deals=1','/images/banners/exclusive-offers.svg'),
('collection_home','The Calm Home','Pieces that make a room feel settled.','/pages/products.html?category=home-and-living','/images/banners/collection-calm-home.svg'),
('collection_style','Everyday Style','Simple staples, worn often.','/pages/products.html?category=fashion','/images/banners/collection-everyday-style.svg');

INSERT INTO settings (setting_key, setting_value) VALUES
('store_name','ShopEase'),
('store_about','ShopEase is a multi-category store for everyday things, chosen with care.'),
('contact_email','support@shopease.example'),
('contact_phone','+8801000000000'),
('contact_address','Sample address, Dhaka, Bangladesh'),
('announcement_shipping','Free shipping on orders over ৳3,000'),
('announcement_returns','Easy 7-day returns'),
('delivery_inside_dhaka','70'),
('delivery_outside_dhaka','130'),
('free_shipping_over','3000'),
('warehouse_name','ShopEase Dispatch Center, Tejgaon'),
('warehouse_lat','23.759500'),
('warehouse_lng','90.392600'),
('social_facebook',''),
('social_instagram',''),
('social_youtube','');

-- Demo reviews, clearly marked. Their account cannot log in. Delete before real use.
INSERT INTO users (name, email, password_hash, is_active) VALUES ('Demo Reviewer A','demo-a@shopease.example','!',0), ('Demo Reviewer B','demo-b@shopease.example','!',0);
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 1, id, 5, 'Sample review for demonstration.' FROM users WHERE email='demo-a@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 2, id, 4, 'Sample review for demonstration.' FROM users WHERE email='demo-a@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 3, id, 5, 'Sample review for demonstration.' FROM users WHERE email='demo-a@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 3, id, 4, 'Sample review for demonstration.' FROM users WHERE email='demo-b@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 5, id, 5, 'Sample review for demonstration.' FROM users WHERE email='demo-a@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 6, id, 4, 'Sample review for demonstration.' FROM users WHERE email='demo-a@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 6, id, 4, 'Sample review for demonstration.' FROM users WHERE email='demo-b@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 7, id, 5, 'Sample review for demonstration.' FROM users WHERE email='demo-a@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 9, id, 5, 'Sample review for demonstration.' FROM users WHERE email='demo-a@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 9, id, 4, 'Sample review for demonstration.' FROM users WHERE email='demo-b@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 10, id, 4, 'Sample review for demonstration.' FROM users WHERE email='demo-a@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 11, id, 5, 'Sample review for demonstration.' FROM users WHERE email='demo-a@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 13, id, 5, 'Sample review for demonstration.' FROM users WHERE email='demo-a@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 14, id, 4, 'Sample review for demonstration.' FROM users WHERE email='demo-a@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 15, id, 5, 'Sample review for demonstration.' FROM users WHERE email='demo-a@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 15, id, 4, 'Sample review for demonstration.' FROM users WHERE email='demo-b@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 17, id, 5, 'Sample review for demonstration.' FROM users WHERE email='demo-a@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 18, id, 4, 'Sample review for demonstration.' FROM users WHERE email='demo-a@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 18, id, 4, 'Sample review for demonstration.' FROM users WHERE email='demo-b@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 19, id, 5, 'Sample review for demonstration.' FROM users WHERE email='demo-a@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 21, id, 5, 'Sample review for demonstration.' FROM users WHERE email='demo-a@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 21, id, 4, 'Sample review for demonstration.' FROM users WHERE email='demo-b@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 22, id, 4, 'Sample review for demonstration.' FROM users WHERE email='demo-a@shopease.example';
INSERT INTO reviews (product_id, user_id, rating, comment) SELECT 23, id, 5, 'Sample review for demonstration.' FROM users WHERE email='demo-a@shopease.example';
