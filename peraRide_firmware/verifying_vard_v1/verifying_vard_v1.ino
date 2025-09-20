#include <SPI.h>
#include <MFRC522.h>

#define SS_PIN     5
#define RST_PIN    4
#define RELAY_PIN 32

int i = 0;

MFRC522 mfrc522(SS_PIN, RST_PIN);  
MFRC522::MIFARE_Key key;

// Generate a key based on UID
void generateKeyFromUID(MFRC522::Uid *uid, MFRC522::MIFARE_Key *genKey) {
  for (byte i = 0; i < 6; i++) {
    genKey->keyByte[i] = uid->uidByte[i % uid->size] ^ (0xA0 + i);
  }
}

void setup() {
  Serial.begin(115200);
  SPI.begin();
  mfrc522.PCD_Init();

  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, HIGH);  // relay OFF by default

  Serial.println("Place card to verify Sector 2...");
  
}

void loop() {
  i = i + 1;
  Serial.println(i);
  // Look for new card
  if (!mfrc522.PICC_IsNewCardPresent() || !mfrc522.PICC_ReadCardSerial()) {
    // no card → make sure relay stays OFF
    digitalWrite(RELAY_PIN, HIGH);
    return;
  }

  // Print UID
  Serial.print("Card UID: ");
  for (byte i = 0; i < mfrc522.uid.size; i++) {
    Serial.print(mfrc522.uid.uidByte[i], HEX);
    Serial.print(" ");
  }
  Serial.println();

  // Generate key
  generateKeyFromUID(&mfrc522.uid, &key);

  byte trailerBlock = 11; // Sector 2 trailer

  // Authenticate
  if (mfrc522.PCD_Authenticate(MFRC522::PICC_CMD_MF_AUTH_KEY_A, trailerBlock, &key, &(mfrc522.uid)) == MFRC522::STATUS_OK) {
    Serial.println("✅ Verification SUCCESS – Correct UID-based key!");
    digitalWrite(RELAY_PIN, LOW);  // turn relay ON
  } else {
    Serial.println("❌ Verification FAILED – Wrong key.");
    digitalWrite(RELAY_PIN, HIGH);   // turn relay OFF
  }

  // Cleanup
  mfrc522.PICC_HaltA();
  mfrc522.PCD_StopCrypto1();

  delay(2000); // wait before next read
}
