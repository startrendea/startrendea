//+------------------------------------------------------------------+
//| STARTREND_License.mqh — MT5 EA Licensing SDK (v1.0)              |
//| RSA-2048 PKCS#1 v1.5 SHA-256 signed tokens · 72h offline grace   |
//| Provided by STARTREND. Do not share private signing keys.        |
//+------------------------------------------------------------------+
#property strict

#ifndef STARTREND_PRODUCT_CODE
   #define STARTREND_PRODUCT_CODE "STR_DEFAULT"
#endif

input string InpLicenseKey      = "";
input string InpLicenseApiBase  = "https://license.startrend.com/api/v1";
input int    InpLicenseInterval = 3600; // seconds between online checks

string   g_licenseKey        = "";
string   g_tokenRaw          = "";
string   g_pubKeyPem         = "";
int      g_activationId      = 0;
bool     g_canOpenNewTrades  = false;
bool     g_canManageExisting = true;
string   g_statusMessage     = "License not initialized";
datetime g_lastOnlineSuccess = 0;
datetime g_tokenGraceExp     = 0;
long     g_lastClockSeen     = 0;
string   g_rsaModHex         = "";
string   g_rsaExpHex         = "010001";

// Public SDK API
bool   License_Initialize()              { return License_DoInit(); }
void   License_Check()                   { License_DoCheck(); }
bool   License_CanOpenNewTrades()        { return g_canOpenNewTrades; }
bool   License_CanManageExistingTrades() { return g_canManageExisting; }
string License_GetStatus()               { return g_statusMessage; }
string License_GetMessage()              { return g_statusMessage; }
void   License_Shutdown()                { g_canOpenNewTrades = false; }

//-- helpers
void HexToBytes(string hex, uchar &out[])
{
   int len = StringLen(hex) / 2;
   ArrayResize(out, len);
   for(int i=0;i<len;i++) out[i] = (uchar)StringToInteger("0x"+StringSubstr(hex, i*2, 2));
}
string BytesToHex(uchar &arr[])
{
   string out = "";
   for(int i=0;i<ArraySize(arr);i++) out += StringFormat("%02x", arr[i]);
   return out;
}
void BytesToLimbs(uchar &bytes[], uint &limbs[])
{
   int n = ArraySize(bytes);
   int limbsCount = (n + 3) / 4;
   ArrayResize(limbs, limbsCount); ArrayInitialize(limbs, 0);
   for(int i=0; i<n; i++)
   {
      int li = i / 4, sh = (i % 4) * 8;
      limbs[li] |= ((uint)bytes[n - 1 - i]) << sh;
   }
}
void LimbsToBytes(uint &limbs[], uchar &bytes[], int byteLen)
{
   ArrayResize(bytes, byteLen); ArrayInitialize(bytes, 0);
   int lc = ArraySize(limbs);
   for(int i=0; i<byteLen; i++)
   {
      int li = i / 4, sh = (i % 4) * 8;
      uint v = (li < lc) ? limbs[li] : 0;
      bytes[byteLen - 1 - i] = (uchar)((v >> sh) & 0xFF);
   }
}
void LimbsMulMod(uint &a[], uint &b[], uint &mod[], uint &res[])
{
   int n = ArraySize(mod);
   uint prod[]; ArrayResize(prod, n*2); ArrayInitialize(prod, 0);
   for(int i=0;i<n;i++)
   {
      ulong carry = 0;
      for(int j=0;j<n;j++)
      {
         ulong cur = (ulong)a[i]*(ulong)b[j] + (ulong)prod[i+j] + carry;
         prod[i+j] = (uint)(cur & 0xFFFFFFFF);
         carry = cur >> 32;
      }
      int k = i + n;
      while(carry > 0 && k < n*2)
      {
         ulong cur = (ulong)prod[k] + carry;
         prod[k] = (uint)(cur & 0xFFFFFFFF);
         carry = cur >> 32; k++;
      }
   }
   uint r[]; ArrayResize(r, n); ArrayInitialize(r, 0);
   for(int bit = n*2*32 - 1; bit >= 0; bit--)
   {
      uint carryBit = 0;
      for(int i=0;i<n;i++)
      {
         uint nc = r[i] >> 31;
         r[i] = (r[i] << 1) | carryBit;
         carryBit = nc;
      }
      int pw = bit / 32, ps = bit % 32;
      uint pv = (pw < n*2) ? prod[pw] : 0;
      r[0] |= ((pv >> ps) & 1);
      bool ge = true;
      for(int i=n-1;i>=0;i--)
      {
         if(r[i] > mod[i]) { ge = true; break; }
         if(r[i] < mod[i]) { ge = false; break; }
      }
      if(ge)
      {
         long borrow = 0;
         for(int i=0;i<n;i++)
         {
            long d = (long)r[i] - (long)mod[i] - borrow;
            if(d < 0) { d += 0x100000000; borrow = 1; } else borrow = 0;
            r[i] = (uint)d;
         }
      }
   }
   ArrayCopy(res, r);
}
void LimbsPowMod(uint &base[], uint &exp[], uint &mod[], uint &res[])
{
   int n = ArraySize(mod);
   uint result[]; ArrayResize(result, n); ArrayInitialize(result, 0);
   result[0] = 1;
   uint b[]; ArrayCopy(b, base);
   int expBits = n * 32;
   for(int bit=0; bit<expBits; bit++)
   {
      if(((exp[bit/32] >> (bit%32)) & 1) == 1)
      {
         uint tmp[]; LimbsMulMod(result, b, mod, tmp); ArrayCopy(result, tmp);
      }
      uint sq[]; LimbsMulMod(b, b, mod, sq); ArrayCopy(b, sq);
   }
   ArrayCopy(res, result);
}
bool VerifyRsaSha256(string payloadB64, string sigB64, string modHex, string expHex)
{
   if(StringLen(modHex) < 64) return false;
   string sigStd = sigB64;
   StringReplace(sigStd, "-", "+"); StringReplace(sigStd, "_", "/");
   while(StringLen(sigStd) % 4 != 0) sigStd += "=";
   uchar src[], dst[];
   int n = StringToCharArray(sigStd, src, 0, WHOLE_ARRAY, CP_UTF8) - 1;
   ArrayResize(src, n);
   int outLen = CryptDecode(CRYPT_BASE64, src, dst);
   if(outLen <= 0) return false;
   uchar sig[]; ArrayCopy(sig, dst);
   uchar modBytes[], expBytes[];
   HexToBytes(modHex, modBytes); HexToBytes(expHex, expBytes);
   uint modL[], expL[], sigL[], resL[];
   BytesToLimbs(modBytes, modL); BytesToLimbs(expBytes, expL); BytesToLimbs(sig, sigL);
   LimbsPowMod(sigL, expL, modL, resL);
   uchar dec[]; LimbsToBytes(resL, dec, ArraySize(modBytes));
   if(dec[0] != 0x00 || dec[1] != 0x01) return false;
   int idx = 2;
   while(idx < ArraySize(dec) && dec[idx] == 0xFF) idx++;
   if(idx >= ArraySize(dec) || dec[idx] != 0x00) return false;
   idx++;
   uchar prefix[] = {0x30,0x31,0x30,0x0d,0x06,0x09,0x60,0x86,0x48,0x01,0x65,0x03,0x04,0x02,0x01,0x05,0x00,0x04,0x20};
   for(int i=0;i<ArraySize(prefix);i++) if(dec[idx+i] != prefix[i]) return false;
   idx += ArraySize(prefix);
   uchar pBytes[];
   int pn = StringToCharArray(payloadB64, pBytes, 0, WHOLE_ARRAY, CP_UTF8) - 1;
   ArrayResize(pBytes, pn);
   uchar hashOut[];
   CryptEncode(CRYPT_HASH_SHA256, pBytes, hashOut);
   for(int i=0;i<32;i++) if(dec[idx+i] != hashOut[i]) return false;
   return true;
}
string HttpPostJson(string url, string jsonBody, string &responseOut)
{
   char postData[];
   int len = StringToCharArray(jsonBody, postData, 0, WHOLE_ARRAY, CP_UTF8) - 1;
   ArrayResize(postData, len);
   string headers = "Content-Type: application/json\r\n";
   char result[]; string resultHeaders;
   ResetLastError();
   int res = WebRequest("POST", url, headers, 5000, postData, result, resultHeaders);
   if(res == -1) { g_statusMessage = "Server unavailable (WebRequest " + IntegerToString(GetLastError()) + ")"; return ""; }
   responseOut = CharArrayToString(result, 0, WHOLE_ARRAY, CP_UTF8);
   return responseOut;
}
string JsonGetString(string json, string key)
{
   string pat = "\"" + key + "\"";
   int pos = StringFind(json, pat); if(pos < 0) return "";
   pos = StringFind(json, ":", pos); if(pos < 0) return "";
   pos++;
   while(pos < StringLen(json) && (StringGetCharacter(json, pos)==' ' || StringGetCharacter(json, pos)=='"')) pos++;
   int end = pos;
   while(end < StringLen(json) && StringGetCharacter(json, end) != '"' && StringGetCharacter(json, end) != ',' && StringGetCharacter(json, end) != '}') end++;
   return StringSubstr(json, pos, end - pos);
}
string EscapeJson(string s) { StringReplace(s, "\\", "\\\\"); StringReplace(s, "\"", "\\\""); return s; }

bool License_DoInit()
{
   g_canManageExisting = true;
   g_canOpenNewTrades   = false;
   g_licenseKey = InpLicenseKey;
   if(StringLen(g_licenseKey) < 8) { g_statusMessage = "Invalid license key input"; return false; }
   return License_OnlineActivateOrVerify();
}

void License_DoCheck()
{
   long now = (long)TimeCurrent();
   if(g_lastClockSeen > 0 && now < g_lastClockSeen - 300)
   {
      g_canOpenNewTrades = false;
      g_statusMessage = "System clock rollback detected — offline authorization blocked";
      return;
   }
   g_lastClockSeen = now;
   if(TimeCurrent() - g_lastOnlineSuccess > InpLicenseInterval) License_OnlineActivateOrVerify();
   else if(TimeCurrent() > g_tokenGraceExp)
   {
      g_canOpenNewTrades = false;
      g_statusMessage = "Offline grace expired — waiting for server verification";
   }
   else
   {
      g_canOpenNewTrades = true;
      g_statusMessage = "Authorized (offline grace active)";
   }
}

bool License_OnlineActivateOrVerify()
{
   long login = AccountInfoInteger(ACCOUNT_LOGIN);
   string company = AccountInfoString(ACCOUNT_COMPANY);
   string server  = AccountInfoString(ACCOUNT_SERVER);
   int tradeMode  = (int)AccountInfoInteger(ACCOUNT_TRADE_MODE);
   string json = "{";
   json += "\"license_key\":\"" + EscapeJson(g_licenseKey) + "\",";
   json += "\"product_code\":\"" + STARTREND_PRODUCT_CODE + "\",";
   json += "\"account_login\":\"" + IntegerToString((int)login) + "\",";
   json += "\"broker_company\":\"" + EscapeJson(company) + "\",";
   json += "\"broker_server\":\"" + EscapeJson(server) + "\",";
   json += "\"account_type\":" + IntegerToString(tradeMode) + ",";
   json += "\"ea_version\":\"1.0.0\"";
   json += "}";
   string endpoint = (g_activationId == 0) ? "/ea/activate" : "/ea/verify";
   string resp = ""; HttpPostJson(InpLicenseApiBase + endpoint, json, resp);
   if(StringLen(resp) == 0)
   {
      if(TimeCurrent() < g_tokenGraceExp) { g_canOpenNewTrades = true; g_statusMessage = "Offline grace active"; return true; }
      g_canOpenNewTrades = false; return false;
   }
   string status = JsonGetString(resp, "status");
   string token  = JsonGetString(resp, "token");
   string pubPem = JsonGetString(resp, "public_key_pem");
   if(status == "activated" || status == "valid")
   {
      string aid = JsonGetString(resp, "activation_id");
      if(StringLen(aid) > 0) g_activationId = (int)StringToInteger(aid);
      g_tokenRaw = token; g_pubKeyPem = pubPem;
      string lines[]; int cnt = StringSplit(pubPem, '\n', lines);
      string b64 = "";
      for(int i=0;i<cnt;i++)
      {
         if(StringFind(lines[i], "BEGIN PUBLIC KEY") >= 0 || StringFind(lines[i], "END PUBLIC KEY") >= 0) continue;
         StringTrimLeft(lines[i]); StringTrimRight(lines[i]); b64 += lines[i];
      }
      uchar der[]; int n = StringToCharArray(b64, der, 0, WHOLE_ARRAY, CP_UTF8) - 1;
      ArrayResize(der, n);
      uchar rawDer[]; CryptDecode(CRYPT_BASE64, der, rawDer);
      int start = ArraySize(rawDer) - 256;
      if(start >= 0)
      {
         uchar modBytes[]; ArrayResize(modBytes, 256);
         for(int i=0;i<256;i++) modBytes[i] = rawDer[start+i];
         g_rsaModHex = BytesToHex(modBytes);
      }
      int dot = StringFind(token, ".");
      if(dot > 0)
      {
         string payloadB64 = StringSubstr(token, 0, dot);
         string sigB64 = StringSubstr(token, dot+1);
         if(VerifyRsaSha256(payloadB64, sigB64, g_rsaModHex, g_rsaExpHex))
         {
            g_canOpenNewTrades = true; g_canManageExisting = true;
            g_lastOnlineSuccess = TimeCurrent();
            g_tokenGraceExp = TimeCurrent() + 72*3600;
            g_statusMessage = "License activated successfully";
            return true;
         }
      }
      g_canOpenNewTrades = false;
      g_statusMessage = "Authorization signature invalid";
      return false;
   }
   string msg = JsonGetString(resp, "detail");
   if(StringLen(msg) == 0) msg = "Authorization failed";
   g_canOpenNewTrades = false;
   g_statusMessage = msg;
   return false;
}
