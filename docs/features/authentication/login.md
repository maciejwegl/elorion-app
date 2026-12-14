# Login

The login screen asks for an eight-digit customer number and a password. The frontend checks the input and sends it to `POST /api/auth/login`. The backend looks up the user, verifies the Argon2 password hash and checks whether the browser has a valid trusted-device cookie.

```mermaid
sequenceDiagram
  actor User
  participant UI as Login screen
  participant API as Backend
  participant DB as PostgreSQL
  participant SMS as Sendly
  User->>UI: Customer number and password
  UI->>API: POST /api/auth/login
  API->>DB: Check credentials and trusted device
  alt Known device
    API->>DB: Create session
    API-->>UI: AUTHENTICATED + session cookie
  else New or unrecognized device
    API->>DB: Create OTP challenge
    API->>SMS: Send code to verified phone
    API-->>UI: OTP_REQUIRED + challenge ID
    User->>UI: Enter code
    UI->>API: POST /api/auth/login/verify-otp
    API->>DB: Verify challenge, trust device, create session
    API-->>UI: AUTHENTICATED + cookies
  end
  UI->>UI: Open dashboard
```

Invalid credentials receive a generic error. The backend tracks failed password attempts and temporarily locks login after five failures. OTP verification has its own expiry and attempt limit; the user can request another code while the current challenge is eligible.

The password is cleared from the login component after submission. A new-device login needs a verified phone number and working Sendly configuration. The visible reset-password button does not currently implement a reset flow.

See [sessions and OTP](sessions-and-otp.md) for cookie and challenge details.
