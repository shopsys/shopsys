# Two-Factor Authentication of Administrators

[TOC]

An administrator can protect their account with a one-time code entered after the password.
They turn it on in their own account (_Administrators > edit > Enable two factor authentication_) and choose where the code comes from:

- an email sent after each login with the password,
- a mobile application such as Google Authenticator.

## Protection of the codes

| Rule                                                                       | Constant to override in your `Administrator` entity                                                         |
| -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| A code from the email is valid for 10 minutes                              | `EMAIL_AUTHENTICATION_CODE_VALID_MINUTES`                                                                   |
| An administrator can enter at most 6 invalid codes in 60 minutes           | `MAX_FAILED_TWO_FACTOR_AUTHENTICATION_ATTEMPTS`, `FAILED_TWO_FACTOR_AUTHENTICATION_ATTEMPTS_PERIOD_MINUTES` |
| A code can be used only once, both from the email and from the application | -                                                                                                           |

The limit belongs to the administrator, not to an IP address, and also covers the forms that turn two-factor authentication on and off.
Neither logging in with the password again nor entering a valid code clears the failed attempts.

Reaching the limit does not log anybody out, it only refuses further codes until the 60 minutes since the first counted attempt pass.
Codes entered in the meantime do not extend this time.
Only someone who knows the password can get to the code form, so if you did not enter the invalid codes yourself, change your password.
The change also ends logins that are waiting for a code, so the limit cannot be used up again with the old password.

## Turning it on

The application can be set up only after the administrator enters a code sent to their email.
Someone who knows only the password therefore cannot connect their own application to the account.

For the same reason, administrators without two-factor authentication cannot change their own email.
It can be changed by another administrator with access to administrators, or by the console command:

```sh
php bin/console shopsys:administrator:change-email <username> <email>
```

Use the command also in a new project, where the default administrators have a placeholder email.

## Custom login form

If you override the template `@ShopsysAdministration/content/login/LoginFormTwoFA.html.twig`, keep the hidden field with the CSRF token.
The firewall refuses codes sent without it because `enable_csrf` is turned on for `two_factor` in `config/packages/security.yaml`.
