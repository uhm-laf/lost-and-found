-- CreateTable
CREATE TABLE "SavedItem" (
    "id" SERIAL NOT NULL,
    "userEmail" TEXT NOT NULL,
    "itemId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SavedItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SavedItem_userEmail_idx" ON "SavedItem"("userEmail");

-- CreateIndex
CREATE UNIQUE INDEX "SavedItem_userEmail_itemId_key" ON "SavedItem"("userEmail", "itemId");

-- AddForeignKey
ALTER TABLE "SavedItem" ADD CONSTRAINT "SavedItem_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "Item"("id") ON DELETE CASCADE ON UPDATE CASCADE;
