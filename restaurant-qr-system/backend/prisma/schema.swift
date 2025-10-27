generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Site {
  id         String    @id @default(uuid())
  name       String
  timezone   String    @default("UTC")
  tables     Table[]
  users      User[]
  menuItems  MenuItem[]
  inventory  InventoryItem[]
  orders     Order[]
  createdAt  DateTime  @default(now())
}

model User {
  id        String   @id @default(uuid())
  site      Site     @relation(fields: [siteId], references: [id])
  siteId    String
  name      String
  role      String
  phone     String?
  active    Boolean  @default(true)
  createdAt DateTime @default(now())
  shifts    Shift[]
}

model Table {
  id        String   @id @default(uuid())
  site      Site     @relation(fields: [siteId], references: [id])
  siteId    String
  label     String
  qrToken   String?
  createdAt DateTime @default(now())
  orders    Order[]
}

model InventoryItem {
  id         String   @id @default(uuid())
  site       Site     @relation(fields: [siteId], references: [id])
  siteId     String
  name       String
  unit       String?
  qtyOnHand  Float    @default(0)
  reorder    Float    @default(0)
  createdAt  DateTime @default(now())
  ingredients MenuIngredient[]
}

model MenuItem {
  id         String   @id @default(uuid())
  site       Site     @relation(fields: [siteId], references: [id])
  siteId     String
  name       String
  description String?
  price      Float
  category   String?
  prepStation String @default("kitchen")
  isActive   Boolean @default(true)
  createdAt  DateTime @default(now())
  ingredients MenuIngredient[]
  orderItems OrderItem[]
}

model MenuIngredient {
  id              String   @id @default(uuid())
  menuItem        MenuItem @relation(fields: [menuItemId], references: [id])
  menuItemId      String
  inventoryItem   InventoryItem @relation(fields: [inventoryItemId], references: [id])
  inventoryItemId String
  qtyRequired     Float
}

model Order {
  id            String      @id @default(uuid())
  site          Site        @relation(fields: [siteId], references: [id])
  siteId        String
  table         Table?      @relation(fields: [tableId], references: [id])
  tableId       String?
  status        String      @default("pending")
  paymentStatus String      @default("unpaid")
  subtotal      Float       @default(0)
  tax           Float       @default(0)
  total         Float       @default(0)
  createdAt     DateTime    @default(now())
  items         OrderItem[]
  transaction   Transaction?
}

model OrderItem {
  id          String  @id @default(uuid())
  order       Order   @relation(fields: [orderId], references: [id])
  orderId     String
  menuItem    MenuItem @relation(fields: [menuItemId], references: [id])
  menuItemId  String
  qty         Int
  price       Float
  status      String   @default("queued")
  notes       String?
}

model Shift {
  id        String   @id @default(uuid())
  user      User     @relation(fields: [userId], references: [id])
  userId    String
  site      Site     @relation(fields: [siteId], references: [id])
  siteId    String
  signInAt  DateTime @default(now())
  signOutAt DateTime?
}

model Transaction {
  id         String   @id @default(uuid())
  order      Order    @relation(fields: [orderId], references: [id])
  orderId    String
  provider   String
  providerTx String?
  amount     Float
  status     String
  createdAt  DateTime @default(now())
}
