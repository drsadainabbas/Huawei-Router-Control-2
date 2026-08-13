// hilinkClient.js
// Core client for talking to the Huawei HiLink HTTP API (used by E5573s and
// most Huawei mobile WiFi / LTE routers). This mirrors exactly what the
// router's own web admin page (http://192.168.8.1) does in the browser:
// it fetches a session id + CSRF token, then sends XML requests to /api/...
//
// Reference: public HiLink API docs used by the open-source
// huawei-lte-api project (github.com/Salamek/huawei-lte-api)

import { XMLParser, XMLBuilder } from 'fast-xml-parser';

const parser = new XMLParser();
const builder = new XMLBuilder({ format: false });

export class HiLinkClient {
  constructor(baseUrl = 'http://192.168.8.1') {
    this.baseUrl = baseUrl;
    this.sessionCookie = null;
    this.csrfToken = null;
  }

  // Fetch a fresh session cookie + CSRF token. Required before login and
  // before any "set" (write) request.
  async refreshSession() {
    const res = await fetch(`${this.baseUrl}/api/webserver/SesTokInfo`, {
      method: 'GET',
    });
    const text = await res.text();
    const cookie = res.headers.get('set-cookie');
    if (cookie) this.sessionCookie = cookie.split(';')[0];

    const data = parser.parse(text);
    this.csrfToken = data?.response?.TokInfo || null;
    return this.csrfToken;
  }

  async _headers(isSet = false) {
    if (!this.sessionCookie || !this.csrfToken) {
      await this.refreshSession();
    }
    const headers = {
      'Content-Type': 'text/xml; charset=UTF-8',
      Cookie: this.sessionCookie || '',
    };
    if (isSet && this.csrfToken) {
      headers['__RequestVerificationToken'] = this.csrfToken;
    }
    return headers;
  }

  // GET-style read call, e.g. get('device/information')
  async get(endpoint) {
    const headers = await this._headers(false);
    const res = await fetch(`${this.baseUrl}/api/${endpoint}`, {
      method: 'GET',
      headers,
    });
    const text = await res.text();
    const parsed = parser.parse(text);
    return parsed?.response ?? parsed;
  }

  // POST-style write call, e.g. set('wlan/wlan-basic-settings', {...})
  async set(endpoint, payload) {
    const headers = await this._headers(true);
    const xmlBody = builder.build({ request: payload });
    const res = await fetch(`${this.baseUrl}/api/${endpoint}`, {
      method: 'POST',
      headers,
      body: xmlBody,
    });
    const text = await res.text();
    const parsed = parser.parse(text);
    return parsed?.response ?? parsed;
  }

  // Login using SCRAM-style challenge Huawei uses (password is hashed,
  // never sent in plaintext). Simplified base64(sha256(...)) flow per
  // HiLink API spec.
  async login(username, password) {
    await this.refreshSession();
    // Huawei's actual scheme: base64(SHA256(username + base64(SHA256(password)) + csrfToken))
    const sha256 = await import('js-sha256');
    const pwHash = btoa(sha256.sha256(password));
    const loginHash = btoa(
      sha256.sha256(username + pwHash + this.csrfToken)
    );

    const result = await this.set('user/login', {
      Username: username,
      Password: loginHash,
      password_type: 4,
    });

    await this.refreshSession(); // refresh token again post-login, required by API
    return result;
  }

  async logout() {
    return this.set('user/logout', { Logout: 1 });
  }
}

export default HiLinkClient;
