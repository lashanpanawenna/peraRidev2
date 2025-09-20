#include <SPI.h>
#include <MFRC522.h>

#define SS_PIN 5
#define RST_PIN 4
#define RELAY_PIN 22  // GPIO pin connected to relay

MFRC522 rfid(SS_PIN, RST_PIN);
byte nuidPICC[4];

void setup() {
  Serial.begin(115200);
  SPI.begin();
  rfid.PCD_Init();
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, HIGH); // Relay off initially
  Serial.println("Ready to scan RFID card...");
}

void loop() {
  if (!rfid.PICC_IsNewCardPresent()) return;
  if (!rfid.PICC_ReadCardSerial()) return;

  // Check if scanned ID matches 23 31 EB 07 => for testing the relay module
  if (rfid.uid.uidByte[0] == 0x23 && rfid.uid.uidByte[1] == 0x31 &&
      rfid.uid.uidByte[2] == 0xEB && rfid.uid.uidByte[3] == 0x07) {
    Serial.println("Authorized card detected! Relay ON.");
    digitalWrite(RELAY_PIN, LOW);  // Turn relay ON
    delay(5000);                    // Keep relay ON for 5 seconds
    digitalWrite(RELAY_PIN, HIGH);   // Turn relay OFF
  } else {
    Serial.println("Unauthorized card, relay remains OFF.");
    digitalWrite(RELAY_PIN, LOW);   // Relay OFF
  }
  
  rfid.PICC_HaltA();
  rfid.PCD_StopCrypto1();
}
