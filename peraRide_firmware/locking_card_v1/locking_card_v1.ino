#include <SPI.h>
#include <MFRC522.h>

#define SS_PIN 5
#define RST_PIN 4
#define RELAY_PIN 22 

MFRC522 mfrc522(SS_PIN, RST_PIN);

MFRC522::MIFARE_Key key;

// Function to generate key from UID
void generateKeyFromUID(MFRC522::Uid *uid, MFRC522::MIFARE_Key *genKey) {
  for (byte i = 0; i < 6; i++) {
    genKey->keyByte[i] = uid->uidByte[i % uid->size] ^ (0xA0 + i); 
  }
}

void setup() {
  Serial.begin(115200);
  SPI.begin();
  mfrc522.PCD_Init();
  Serial.println("Place card to lock Sector 2...");
}

void loop() {
  if (!mfrc522.PICC_IsNewCardPresent() || !mfrc522.PICC_ReadCardSerial()) {
    return;
  }

  Serial.print("Card UID: ");
  for (byte i = 0; i < mfrc522.uid.size; i++) {
    Serial.print(mfrc522.uid.uidByte[i], HEX); Serial.print(" ");
  }
  Serial.println();

  // Generate key from UID
  generateKeyFromUID(&mfrc522.uid, &key);

  Serial.print("Generated Key: ");
  for (byte i = 0; i < 6; i++) {
    Serial.print(key.keyByte[i], HEX); Serial.print(" ");
  }
  Serial.println();

  byte sector = 2;
  byte trailerBlock = 11; // sector trailer of sector 2
  MFRC522::MIFARE_Key defaultKey;
  for (byte i = 0; i < 6; i++) defaultKey.keyByte[i] = 0xFF;

  // Authenticate with default key A
  if (mfrc522.PCD_Authenticate(MFRC522::PICC_CMD_MF_AUTH_KEY_A, trailerBlock, &defaultKey, &(mfrc522.uid)) != MFRC522::STATUS_OK) {
    Serial.println("Authentication with default key failed");
    mfrc522.PICC_HaltA();
    mfrc522.PCD_StopCrypto1();
    return;
  }

  // Prepare sector trailer with new key A
  byte trailerData[16] = {
    key.keyByte[0], key.keyByte[1], key.keyByte[2], key.keyByte[3], key.keyByte[4], key.keyByte[5], // Key A
    0xFF, 0x07, 0x80, 0x69, // Access bits (default safe values)
    0xFF, 0xFF, 0xFF, 0xFF, 0xFF, 0xFF  // Key B (kept default)
  };

  // Write new keys
  MFRC522::StatusCode status = mfrc522.MIFARE_Write(trailerBlock, trailerData, 16);
  if (status == MFRC522::STATUS_OK) {
    Serial.println("Sector 2 locked with new UID-based key.");
  } else {
    Serial.print("Write failed: "); Serial.println(mfrc522.GetStatusCodeName(status));
  }

  mfrc522.PICC_HaltA();
  mfrc522.PCD_StopCrypto1();
  delay(2000);
}
