# Arena Web Security meeting registration

GitHub Pages-এ রাখা static page + Google Apps Script backend। Apps Script registration-এর নাম, email, phone number, country ও role একটি private Google Sheet-এ রাখে এবং সফল submission-এর পরে Meet link দেখায়।

## 1. Meet link ও backend তৈরি করুন

1. Google Meet-এ meeting তৈরি করে আসল `https://meet.google.com/...` link নিন। এই starter link তৈরি করে না।
2. [script.google.com](https://script.google.com)-এ নতুন standalone project খুলুন। `Code.gs`-এর code paste করুন এবং `MEET_URL`-এ আপনার Meet link বসান।
3. **Deploy → New deployment → Web app** বেছে নিন। **Execute as: Me** এবং access **Anyone** দিন, তারপর Deploy করুন। প্রথমবার Google authorization চাইবে।
4. Apps Script deployment URL কপি করুন। প্রথম submission-এ script আপনার Google account-এ private registration spreadsheet বানাবে; সেখান থেকে নাম/email দেখবেন।

## 2. HTML configure করুন

`index.html`-এ form-এর `action="YOUR_APPS_SCRIPT_WEB_APP_URL"`-এর জায়গায় deployment URL বসান। Meeting details box-এ তারিখ, সময় ও time zone লিখুন।

## 3. GitHub-এ প্রকাশ করুন

`index.html` GitHub repository-র root-এ রাখুন; `Code.gs`-কে Apps Script project-এ রাখুন। GitHub repository-তে **Settings → Pages** থেকে `Deploy from a branch` বেছে `main` এবং `/ (root)` publish করুন। প্রকাশিত Pages URL participants-দের দিন।

## Form-এ কী সংগ্রহ হয়

নাম, email, phone number, country, ভূমিকা এবং consent। এসব personal information private Google Sheet-এ থাকবে, public GitHub repository-তে নয়। Email/phone শুধু registration পরিচালনার জন্য ব্যবহার করুন এবং Sheet access সীমিত রাখুন। Apps Script-এ basic validation ও honeypot spam field আছে; production-এ বেশি registration বা abuse হলে CAPTCHA/stronger rate limit যোগ করুন।

> Meet URL submit করার পর দেখালেও এটি password gate নয়—link পেলে participant সেটি অন্যদের সঙ্গে share করতে পারেন।

