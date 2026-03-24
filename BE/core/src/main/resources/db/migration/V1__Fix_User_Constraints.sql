DO $$ 
BEGIN 
    IF EXISTS (SELECT FROM pg_tables WHERE schemaname = 'poco_core' AND tablename = 'users') THEN
        ALTER TABLE users ALTER COLUMN bank_account_verification_id DROP NOT NULL;
        ALTER TABLE users ALTER COLUMN bank_user_id DROP NOT NULL;
    END IF;
END $$;
