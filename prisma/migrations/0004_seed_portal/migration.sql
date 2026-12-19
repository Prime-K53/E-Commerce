-- Seed portal reference data (idempotent). Reversible only by deleting rows.
INSERT INTO CustomerCategory (id, key, nameEn, nameNy, sortOrder, active)
SELECT 'cat_retail','retail','Individual Retail','Ogulitsa Payekha',1,1
WHERE NOT EXISTS (SELECT 1 FROM CustomerCategory WHERE key='retail');
INSERT INTO CustomerCategory (id, key, nameEn, nameNy, sortOrder, active)
SELECT 'cat_school','school','Schools','Masukulu',2,1
WHERE NOT EXISTS (SELECT 1 FROM CustomerCategory WHERE key='school');
INSERT INTO CustomerCategory (id, key, nameEn, nameNy, sortOrder, active)
SELECT 'cat_company','company','Companies and Offices','Makampani',3,1
WHERE NOT EXISTS (SELECT 1 FROM CustomerCategory WHERE key='company');
INSERT INTO CustomerCategory (id, key, nameEn, nameNy, sortOrder, active)
SELECT 'cat_wholesale','wholesale','Wholesale Retailers','Ogulitsa Ambiri',4,1
WHERE NOT EXISTS (SELECT 1 FROM CustomerCategory WHERE key='wholesale');
INSERT INTO CustomerCategory (id, key, nameEn, nameNy, sortOrder, active)
SELECT 'cat_gov','government','Government and NGOs','Boma ndi Mabungwe',5,1
WHERE NOT EXISTS (SELECT 1 FROM CustomerCategory WHERE key='government');
INSERT INTO CustomerCategory (id, key, nameEn, nameNy, sortOrder, active)
SELECT 'cat_reseller','reseller','Resellers and Distributors','Ogulitsanso',6,1
WHERE NOT EXISTS (SELECT 1 FROM CustomerCategory WHERE key='reseller');

INSERT INTO Role (id,name,labelEn,labelNy,permissions,isSystem)
SELECT 'role_owner','ACCOUNT_OWNER','Account Owner','Mwini Akaunti','["account.manage","branch.manage","user.invite","user.deactivate","order.place","order.view","order.track","invoice.view","payment.view","statement.view","quotation.request","quotation.approve","document.view","credit.view","delivery.track","reorder","profile.edit"]',1
WHERE NOT EXISTS (SELECT 1 FROM Role WHERE name='ACCOUNT_OWNER');
INSERT INTO Role (id,name,labelEn,labelNy,permissions,isSystem)
SELECT 'role_procurement','PROCUREMENT_OFFICER','Procurement Officer','Woyang anira Katundu','["product.browse","cart.manage","order.place","order.view","order.track","quotation.request","quotation.view","document.view","reorder"]',1
WHERE NOT EXISTS (SELECT 1 FROM Role WHERE name='PROCUREMENT_OFFICER');
INSERT INTO Role (id,name,labelEn,labelNy,permissions,isSystem)
SELECT 'role_accountant','ACCOUNTANT','Accountant','Woyang anira Ndalama','["invoice.view","receipt.view","payment.view","statement.view","balance.view","document.view"]',1
WHERE NOT EXISTS (SELECT 1 FROM Role WHERE name='ACCOUNTANT');
INSERT INTO Role (id,name,labelEn,labelNy,permissions,isSystem)
SELECT 'role_branch','BRANCH_MANAGER','Branch Manager','Woyang anira Nthambi','["branch.access","order.view","order.track","document.view","delivery.track"]',1
WHERE NOT EXISTS (SELECT 1 FROM Role WHERE name='BRANCH_MANAGER');
INSERT INTO Role (id,name,labelEn,labelNy,permissions,isSystem)
SELECT 'role_viewer','VIEWER','Viewer','Wowonera','["order.view","invoice.view","document.view"]',1
WHERE NOT EXISTS (SELECT 1 FROM Role WHERE name='VIEWER');
