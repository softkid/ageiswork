-- Google sign-in: remember the Google account (OIDC "sub") linked to each user.
ALTER TABLE auth_users ADD COLUMN google_sub TEXT;
CREATE UNIQUE INDEX auth_users_google_sub ON auth_users(google_sub) WHERE google_sub IS NOT NULL;
