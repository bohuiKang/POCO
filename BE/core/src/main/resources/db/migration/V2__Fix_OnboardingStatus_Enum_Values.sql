-- V2__Fix_OnboardingStatus_Enum_Values.sql
-- Update MYDATA_CONNECTED to MY_DATA_CONNECTED in users table to match the modified enum spelling

UPDATE users 
SET onboarding_status = 'MY_DATA_CONNECTED' 
WHERE onboarding_status = 'MYDATA_CONNECTED';

-- Also check if any other values need underscore (based on OnboardingStatus.java)
-- SALARY_SET, BUDGET_PROPOSED already have underscores in the enum and likely in DB.
-- PENDING, CERTIFICATE_ISSUED, COMPLETED are also likely fine.
