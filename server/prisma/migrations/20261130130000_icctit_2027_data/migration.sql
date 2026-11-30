-- ICCTIT 2027 conference data migration.
-- Preserve registration rows and tier IDs while replacing the conference catalogue.
UPDATE "ConferenceConfig"
SET
  "conferenceName" = 'International Conference on Consumer Technologies and Innovation Transfer',
  "shortName" = 'ICCTIT 2027',
  "conferenceDatesText" = '29–31 July 2027',
  "startDate" = TIMESTAMP '2027-07-29 09:00:00',
  "endDate" = TIMESTAMP '2027-07-31 18:00:00',
  "cmtSubmissionUrl" = '',
  "cmtGuidelinesUrl" = '',
  "ieeeRecordNumber" = '',
  "isbn" = '',
  "contactEmail" = '',
  "tutorialFormUrl" = '',
  "specialSessionUrl" = '',
  "reviewerFormUrl" = '',
  "aboutConference" = ARRAY[
    'ICCTIT 2027 — the International Conference on Consumer Technologies and Innovation Transfer — brings together researchers, academicians, engineers, entrepreneurs, and industry professionals to advance consumer technologies and translate engineering innovation into real-world impact.',
    'Theme: Technology Transfer for Consumer Satisfaction: Bridging Engineering Innovation and Real-World Impact.',
    'The conference takes place from 29–31 July 2027 at Vishwakarma Institute of Technology, Pune, and welcomes research across artificial intelligence and agentic technologies; smart consumer electronics, IoT and connected technologies; immersive technologies, human-computer interaction and extended reality; sustainable engineering and smart manufacturing; and emerging consumer technologies, cybersecurity and technology commercialization.'
  ]
WHERE id = 1;

-- Registration fees are the supplied final INR amounts. No tax, co-author,
-- or international amount was supplied, so those values are not invented.
UPDATE "RegistrationTier"
SET "memberCategory" = 'IEEE Student', "indianFeeDisplay" = '₹5,500',
    "indianBaseFeeInr" = 5500, "gstPercent" = 0, "indianTotalFeeInr" = 5500,
    "foreignFeeUsd" = 0, "isIeeeMember" = true, "participantType" = 'STUDENT', "displayOrder" = 1
WHERE "memberCategory" ILIKE '%student%' AND "isIeeeMember" = true;

UPDATE "RegistrationTier"
SET "memberCategory" = 'Non-IEEE Student', "indianFeeDisplay" = '₹6,000',
    "indianBaseFeeInr" = 6000, "gstPercent" = 0, "indianTotalFeeInr" = 6000,
    "foreignFeeUsd" = 0, "isIeeeMember" = false, "participantType" = 'STUDENT', "displayOrder" = 2
WHERE "memberCategory" ILIKE '%student%' AND "isIeeeMember" = false;

UPDATE "RegistrationTier"
SET "memberCategory" = 'IEEE Academic Professional', "indianFeeDisplay" = '₹6,500',
    "indianBaseFeeInr" = 6500, "gstPercent" = 0, "indianTotalFeeInr" = 6500,
    "foreignFeeUsd" = 0, "isIeeeMember" = true, "participantType" = 'PROFESSIONAL', "displayOrder" = 3
WHERE "memberCategory" ILIKE '%professional%' AND "isIeeeMember" = true;

UPDATE "RegistrationTier"
SET "memberCategory" = 'Non-IEEE Academic Professional', "indianFeeDisplay" = '₹7,000',
    "indianBaseFeeInr" = 7000, "gstPercent" = 0, "indianTotalFeeInr" = 7000,
    "foreignFeeUsd" = 0, "isIeeeMember" = false, "participantType" = 'PROFESSIONAL', "displayOrder" = 4
WHERE "memberCategory" ILIKE '%professional%' AND "isIeeeMember" = false;

UPDATE "RegistrationTier"
SET "memberCategory" = 'Industry', "indianFeeDisplay" = '₹9,000',
    "indianBaseFeeInr" = 9000, "gstPercent" = 0, "indianTotalFeeInr" = 9000,
    "foreignFeeUsd" = 0, "isIeeeMember" = false, "participantType" = 'ATTENDEE', "displayOrder" = 5
WHERE "participantType" = 'ATTENDEE';

-- Replace obsolete 2026 dates with the only confirmed date range.
DELETE FROM "ImportantDate";
INSERT INTO "ImportantDate"
  ("label", "dateText", "isoDate", "extendedText", "category", "displayOrder", "isActive", "createdAt", "updatedAt")
VALUES
  ('ICCTIT 2027 Conference Dates', '29–31 July 2027',
   TIMESTAMP '2027-07-29 09:00:00', NULL, 'CONFERENCE', 1, true, NOW(), NOW());

-- Refresh track names and their four supplied topic labels in-place.
UPDATE "Track" SET "title" = 'Artificial Intelligence, Generative AI and Agentic Technologies' WHERE "trackNumber" = 1;
UPDATE "Track" SET "title" = 'Smart Consumer Electronics, IoT and Connected Technologies' WHERE "trackNumber" = 2;
UPDATE "Track" SET "title" = 'Immersive Technologies, Human-Computer Interaction and Extended Reality' WHERE "trackNumber" = 3;
UPDATE "Track" SET "title" = 'Sustainable Engineering and Smart Manufacturing' WHERE "trackNumber" = 4;
UPDATE "Track" SET "title" = 'Emerging Consumer Technologies, Cybersecurity and Technology Commercialization' WHERE "trackNumber" = 5;
