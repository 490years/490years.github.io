# LEGAL.md: 490years.com rebuild

Status: **STATUS: done (audit and drafting). Several items need the user's decisions or outside permissions before the site can ship.**

Scope: `index.html` (the live article, 1127 lines, 38 `<img>` tags), `evidence/`, the copy of the article in `README.md` (not modified), and the rebuild plan in `PLAN.md`. Nothing outside `legal/` was edited.

This is a legal analysis for the site owner's review. It is not legal advice from a qualified lawyer. Where it says "verify", the point has not been confirmed against a primary source.

---

## 0. Method, sources and limits

**Statute and regulation citations (all from successful openlaw calls):**

| Cited as | Source | openlaw result |
|---|---|---|
| UK CDPA 1988 s.30(1), (1ZA), (1A), (2), (4) (fair dealing: criticism/review; quotation; acknowledgement; contract override) | legislation.gov.uk `ukpga/1988/48/section/30` | Fetched, in force, licence OGL v3.0 |
| UK PECR 2003 reg. 6 (storing or accessing information on terminal equipment) | legislation.gov.uk `uksi/2003/2426/regulation/6` | Fetched, in force, OGL v3.0 |
| GDPR (Regulation (EU) 2016/679) Art. 3 (territorial scope), Art. 13 (information at collection) | EUR-Lex CELEX 32016R0679 | Fetched; licence Decision 2011/833/EU |
| InfoSoc Directive 2001/29/EC Art. 5(3)(d) (quotation exception) | EUR-Lex CELEX 32001L0029 | Fetched as full text (no article index); Art. 5(3)(d) quoted from the text |

**Not cited, because openlaw did not return the text:**
- **US fair use (17 U.S.C. §107) and US case law.** `search_us_caselaw` failed twice (CourtListener HTTP 405). `lookup_statute` covers UK law only, and openlaw has no US Code lookup. No US authority is cited here. The article's author location is unknown, so a US analysis is a gap.
- **German case law on Google Fonts and IP addresses.** `search_de_caselaw` failed twice (HTTP 410). I have not cited any decision on this point. Self-hosting the fonts (already in the plan) removes the issue whatever the case law says.
- **Israeli copyright law** (relevant to IAA images). Not checked.

**Web sources (not law; stated as such):**
- Scripture policy: Friendship Press licensing page, `https://friendshippress.org/bible-licensing` (read by a web-fetch subagent; quotes checked against the report). Search summaries from Yale and oremus were used only for cross-checking.
- IAA Dead Sea Scrolls terms: `https://www.deadseascrolls.org.il/terms` (read by a web-fetch subagent).
- Sefaria licence guidance: `https://help.sefaria.org/hc/en-us/articles/18490043237148` (search snippet only; not read in full).
- Cambridge University Library: the Terms and Conditions page returned HTTP 301 to the site root, and the CUDL record returned HTTP 403. **Not verified.**

**Image licences:** I checked the credit lines against the HTML. I did **not** open each image's source page to confirm its licence. Each row says "verify" where that matters. Verification is a pre-launch task, listed in §9.

**Jurisdiction:** the analysis is written for a UK or EU audience (GDPR and CDPA). The site is public on the web, and the author's location is unknown. Confirm the governing-law position with a lawyer where it matters.

---

## Decision recorded: accepted risk, no permission requests

The site owner has decided to keep the content as it is. No permission requests will be drafted or sent, and no images or quotations will be swapped or removed on legal grounds. The owner considers the current use legally acceptable.

This decision accepts, and does not resolve, the following risks from this review:
- **R1, R2 (IAA and Israel Museum images):** the IAA terms reserve all rights and forbid reproduction without express written permission. The owner accepts this risk.
- **R3 (NRSV/NRSVue quotations):** the rights position for a website is unresolved. The owner accepts this risk.
- **R4–R6 (Megiddo, livius.org, lavia.org, CUL images):** no licence is stated. The owner accepts this risk.

Not affected by this decision, and still to do: the self-hosting of fonts (R10), the privacy note, the removal of the unreferenced `evidence/` files from `public/`, and the verification steps in section 9 that are not about rights.

The owner should be aware that these accepted risks could lead to a takedown request or a complaint from a rights holder.

## 1. Image licensing table

### 1.1 Counts

- `index.html` has **38 `<img>` tags**, which are **26 distinct files**. Twelve tags reuse files: the six Dead Sea Scrolls images each appear three times (key points, evidence, reference material), and the Damascus Document appears three times too.
- The 38 tags sit in three sections: Key points (6 tags), Evidence (26 tags) and Reference Material (6 tags).
- Five files in `evidence/` are **not used** by `index.html`: `11Q13.png`, `BM 21901.jpg`, `Events surrounding the reign of Tukulti-Ninurta I, 1243-1207 BCE.jpg`, `Gezer Calendar.jpg`, `Mesopotamian Chronicle of Early Kings.jpg`. They have no credit on the site. See §1.4.

### 1.2 Table: each distinct image file

Line numbers are from `index.html`. "Use" lists every line where the image appears.

**Status key:** **OK** = licence stated on site and nothing obvious to fix (still verify the source). **FIX** = add licence or attribution wording, or correct an attribution. **PERM** = permission needed, or swap, before publishing.

| # | File (in `evidence/`) | Section / lines | Credit as shown on the site (line) | Licence stated | What the licence requires | Status | Risk |
|---|---|---|---|---|---|---|---|
| 1 | `Limmu List.jpg` | Evidence, 768 | "Photo by Jona Lendering / livius.org." (769) | None | Unknown. Photographer and site claim copyright; no licence stated | **PERM** | Medium |
| 2 | `Manuscript of the Assyrian Eponym Chronicle from Nineveh.jpg` | Evidence, 773 | "© The Trustees of the British Museum. Shared under CC BY-NC-SA 4.0." (774) | CC BY-NC-SA 4.0 (BM) | Attribution; NonCommercial; ShareAlike; licence link; indicate changes (crop or resize) | **OK** (verify on BM page) | Low |
| 3 | `Esarhaddon's Prism A.jpg` | Evidence, 779 (linked to BM W_1929-1012-1) | Credit at 781: "Photos by Osama Shukir Muhammed Amin / CC BY-NC-SA 4.0." | CC BY-NC-SA 4.0 (per credit) | Attribution to the named photographer; NC; SA; licence link | **FIX**: the one credit line covers both prisms, but the link on Prism A goes to the BM, not the photographer. Separate credit per image. Verify the photographer's licence (see §1.3). | Medium |
| 4 | `Esarhaddon's Prism B.jpg` | Evidence, 780 (linked to worldhistory.org) | Same credit line, 781 | As row 3 | As row 3 | **FIX** (as row 3; verify) | Medium |
| 5 | `Tel Hadid 1.jpg` | Evidence, 786 | "© Israel Museum, Jerusalem / Courtesy of IAA." (788) | None (rights reserved) | Written permission | **PERM** | High |
| 6 | `Tel Hadid 2.jpg` | Evidence, 787 | As row 5 (788) | None | Written permission | **PERM** | High |
| 7 | `BM 32312.jpg` | Evidence, 792 | "Photo by Alberto Giannese / © British Museum / CC BY-NC-SA 4.0." (793) | CC BY-NC-SA 4.0 | As row 2 | **OK** (verify; the line gives two rights holders, so confirm which applies) | Low |
| 8 | `Megiddo ruins.jpg` | Evidence, 798 (academia.edu) | "© The Megiddo Expedition / Sasha Flit / Tel Aviv University." (801) | None | Written permission from rights holder | **PERM** | Medium-High |
| 9 | `Megiddo pottery A.jpg` | Evidence, 799 | As row 8 (801) | None | Permission | **PERM** | Medium-High |
| 10 | `Megiddo pottery B.jpg` | Evidence, 800 | As row 8 (801) | None | Permission | **PERM** | Medium-High |
| 11 | `Early Years of Nebuchadnezzar chronicle, dated 590 BC.jpg` | Evidence, 805 | "Photo by Jona Lendering / livius.org." (806) | None | Unknown | **PERM** | Medium. Also an accuracy issue: the heading says "594 BCE", the caption says "605-594 BCE", and the filename says "dated 590 BC". Not a legal point; flagged for the author. |
| 12 | `VAT 4956.jpg` | Evidence, 810 | "Image courtesy of the Vorderasiatisches Museum Berlin / electronic Babylonian Library (eBL), used under CC BY-NC-SA 4.0." (811) | CC BY-NC-SA 4.0 | As row 2 | **OK** (verify on eBL) | Low |
| 13 | `Cyrus Cylinder.jpg` | Evidence, 816 (Wikipedia) | "Photo by Prioryman, courtesy of The British Museum, used under CC BY-SA 3.0." (817) | CC BY-SA 3.0 | Attribution; ShareAlike; licence link (3.0); indicate changes | **OK** (verify on Commons; keep the 3.0 link, not 4.0) | Low |
| 14 | `Elephantine Papyri.jpg` | Evidence, 822 (Wikipedia) | "Photo by Osama Shukir Muhammed Amin / CC BY-NC-SA 4.0." (823) | CC BY-NC-SA 4.0 (per credit) | As row 2 | **OK** (verify photographer's licence on Commons) | Low |
| 15 | `BM 32234 Babylonian cuneiform tablet ... .jpg` | Evidence, 828 | "© The Trustees of the British Museum. Shared under CC BY-NC-SA 4.0." (829) | CC BY-NC-SA 4.0 | As row 2 | **OK** (verify) | Low |
| 16 | `Ptolemy's Canon.jpg` | Evidence, 834 (lavia/Wikipedia) | "Photo: lavia.org" (835) | None | Unknown | **PERM** (or swap) | Medium |
| 17 | `Jehohanan's heel bone.jpg` | Evidence, 894 | "Photo: Gary Lee Todd / Wikimedia Commons." (895) | Not stated on site | Depends on the Commons licence | **FIX**: look up the Commons licence, then add it. | Low-Medium |
| 18 | `Fasti Ostienses.jpg` | Evidence, 899 | "Photo: EDR (Epigraphic Database Roma / EDR121671) via Wikimedia Commons." (900) | Not stated on site | Depends on the Commons/EDR licence | **FIX**: verify, then add licence and link. | Low-Medium |
| 19 | `Pilate Stone.jpg` | Evidence, 905 | "© Israel Museum, Jerusalem / Courtesy of IAA." (905) | None (rights reserved) | Written permission | **PERM** | High |
| 20 | `Fasti Praenestini fragments.jpg` | Evidence, 909 | "Photo: Marie-Lan Nguyen / Wikimedia Commons." (910) | Not stated on site | Depends on the Commons licence | **FIX**: verify, then add licence and link. | Low-Medium |
| 21 | `Damascus Document, MB, folio 19, line 35.png` | Key points 709; Evidence 843; Reference 984 | "Cambridge University Library, T-S 16.311, p. 2 / Reproduced by kind permission of the Syndics of Cambridge University Library." (710, 844, 985) | None. "Reproduced by kind permission" is a permission statement, not a licence | Written permission from CUL unless a licence is confirmed | **PERM** (verify CUDL rights statement; the attempt returned HTTP 403) | Medium |
| 22 | `11Q13BW.png` | Key points 719; Evidence 853; Reference 994 | "Dead Sea Scrolls, Fragment 11Q13, 100 BCE. Photo: IAA." (720) | None. IAA terms reserve all rights (see §1.3) | Express prior written permission of the IAA | **PERM** | High |
| 23 | `4Q246.jpg` | Key points 728; Evidence 862; Reference 1003 | "Dead Sea Scrolls, Fragment 4Q246, 50-100 BCE. Photo: IAA." (729) | None (IAA) | As row 22 | **PERM** | High |
| 24 | `4Q521.jpg` | Key points 742; Evidence 876; Reference 1017 | "Dead Sea Scrolls, Fragment 4Q521, 50-100 BCE. Photos: IAA." (744) | None (IAA) | As row 22 | **PERM** | High |
| 25 | `4Q521_text.jpg` | Key points 743; Evidence 877; Reference 1018 | As row 24 (744) | None (IAA) | As row 22 | **PERM** | High |
| 26 | `4Q285.jpg` | Key points 755; Evidence 889; Reference 1030 | "Dead Sea Scrolls, Fragment 4Q285, 1-50 BCE. Photo: IAA." (756) | None (IAA) | As row 22 | **PERM** | High |

**Counts by status (26 distinct files):** OK, 6 files (rows 2, 7, 12, 13, 14, 15). FIX, 5 files (rows 3, 4, 17, 18, 20). PERM, 15 files (rows 1, 5, 6, 8, 9, 10, 11, 16, 19, 21, 22, 23, 24, 25, 26). Row 11 is PERM for its licence, and it also has a caption accuracy issue noted in its row.

### 1.3 Why the PERM items are PERM

**Israel Antiquities Authority (IAA), Dead Sea Scrolls images (rows 22–26), and the Israel Museum / IAA (rows 5, 6, 19).**
The IAA terms page, `https://www.deadseascrolls.org.il/terms`, says (quoted from the subagent's read, verbatim):
- "Website, text and images © 2026 Israel Antiquities Authority."
- "All rights reserved. This material may not be reproduced, displayed, modified or distributed in any form, with the exception of single copies for private use, without the express prior written permission of the Israel Antiquities Authority, and in compliance with the stipulated terms of use."
- "For information on licensing content from this site please contact us" (mailto: contact@deadseascrolls.org.il).

So the Dead Sea Scrolls photos are not licensed for public reproduction. The site's credit line does not create a licence. The article uses the images to illustrate a scholarly argument, so there is a possible **criticism or quotation** argument under CDPA s.30(1) and (1ZA) (UK) or InfoSoc Art. 5(3)(d) (EU). Both need that use to be fair dealing or fair practice, to the extent required, with a sufficient acknowledgement. The argument is plausible but untested, and it does not apply to an unlicensed reproduction of a whole photograph in a site that is not a review. **Risk: high.** The fair-dealing route is a fallback, not a plan. The recommended route is written permission from the IAA.

The Israel Museum credit (rows 5, 6, 19) is "© Israel Museum, Jerusalem / Courtesy of IAA." I have not read Israel Museum terms. Treat it as reserved until the museum confirms otherwise.

**Cambridge University Library (row 21).** The credit "Reproduced by kind permission of the Syndics of Cambridge University Library" is a permission statement, not a licence. The CUL Image Supply and Reproduction page redirected to the site root (HTTP 301), and the CUDL record for T-S 16.311 returned HTTP 403. **I could not verify the CUL terms.** Confirm with CUL (Genizah Research Unit: genizah@lib.cam.ac.uk, the address the search summary gave) before publishing.

**Megiddo Expedition (rows 8–10).** The credit names the expedition and the photographer, and the image is taken from an academia.edu page. No licence is stated. Contact the expedition or the photographer.

**livius.org (rows 1, 11) and lavia.org (row 16).** Credited to a named photographer or site, with no licence. Ask permission, or swap for a source with a stated licence.

### 1.4 Recommended action for each PERM image

| Option | Use it for | Risk left |
|---|---|---|
| A. Request written permission | IAA DSS images (rows 22–26); Israel Museum images (rows 5, 6, 19); Megiddo (8–10); CUL (21) | Depends on the reply. The user has to send these requests. |
| B. Swap for a licensed or public-domain image | Limmu List (1), Nebuchadnezzar (11), Ptolemy's Canon (16). Also possibly the Pilate Stone (19), if a CC or PD photo of the same object exists on Commons | The article's text refers to specific images. Changing one changes the evidence shown. Author's decision. |
| C. Keep under a fair-dealing or fair-practice analysis | Only where the image is essential to a criticism argument | High. Needs a documented analysis and a lawyer's sign-off, and the image must be acknowledged in full. |
| D. Remove (unlicensed, low value) | Nothing recommended by default | Loses content. The plan says all 38 images stay. Removing any image is a change to the article and needs the user's decision. |

**My recommendation:** start with A for the IAA and Israel Museum images, because the article depends on them. Use B only if the author agrees to the swap. Use C only for the Dead Sea Scrolls images, with a written analysis.

### 1.5 Unreferenced files in `evidence/`

- `11Q13.png` (1.5 MB), `BM 21901.jpg`, `Events surrounding the reign of Tukulti-Ninurta I, 1243-1207 BCE.jpg`, `Gezer Calendar.jpg`, `Mesopotamian Chronicle of Early Kings.jpg`. These are not used by `index.html`, and they have no credit or licence in the repo.
- `evidence/` is in a git repo. If the repo is public, these files are published with no credit.
- **Recommendation:** do not copy them to `public/`, so the static output never contains them (this is safe under the plan). **User decision:** whether to delete them from the repo, or keep them with a provenance note. Keep them only if the user knows their licence.

---

## 2. Scripture and text quotations

### 2.1 Which translations the article quotes

I compared the quoted wording against the NRSV/NRSVue, as the Daniel 9 quote uses capitalised pronouns for God ("He shall make…"), which is the NRSVue convention. Identification is by comparison, not by the author's statement. **The author has not named the translation anywhere.**

| Passage(s) (lines) | Likely translation | Confidence |
|---|---|---|
| Daniel 9:24–27 (651) | NRSVue (capitalised "He"; wording matches the NRSV text) | High |
| Daniel 12:11–12 (652, 758) | NRSV family. **The author inserts "(1290)" and "(1335)" inside the quotation.** | High on the base text; the insertion is the author's |
| Jeremiah 29:10; Isaiah 7:8; Isaiah 23:15 (687, 690, 691) | NRSV family ("For thus says the LORD" form) | Medium-High |
| Matthew 24:34 (694, 842, 983); Luke 7:22; Matthew 11:4–5; Luke 1:32, 35; Revelation 1:7; Revelation 19:15; John 19:34–37; 2 Thessalonians 2:8; Zechariah 12:10; 1 John 3:8; Colossians 2:15; Ezra 4:2 (in §Key points); 1 Samuel 2:6 (740, 875) | NRSV / NRSVue family | Medium-High |
| Ezra 7:7–28 (702) | **Unidentified.** Spelling "Ar-ta-xerx′es", "in the seventh year of Ar-ta-xerx′es the king" is not NRSV ("in the seventh year of King Artaxerxes"). | Low |
| Daniel 9:1–2 (688) | **Unidentified.** "contemplated the calculations" is not NRSV wording. | Low |
| Hebrews 7:15–17, 25 (718, 852, 993) | **Unidentified.** "It is even more obvious…" differs from NRSV. | Low |
| Numbers 14:34 (two versions: 683 "toured the Land forty days"; 697/708/842/983 "forty days, for every day a year… you shall bear your iniquity") | **Two different renderings, neither confirmed as NRSV.** The article quotes the same verse differently in two places. | Low |
| Genesis 2:2 (683); 1 Kings 4:7 (683) | Genesis 2:2 appears to match NIV wording (from memory; not checked against a source). 1 Kings 4:7 is **unidentified** (does not match my recollection of NRSV or NIV). | Low |
| Numbers 32:13 (697) | NRSV-like, with capitalised "He" (NRSVue-like) | Medium |
| Ezekiel 4:6; Genesis 7:11, 8:3–4, 8:14; Genesis 7:24 (683); Luke 3:21; Luke 3:23 (in 3rd-party text); Isaiah 45:1 (mention only) | Mixed or not quoted in full | Low |
| Talmud (Rosh Hashanah 25a; Sanhedrin 43a; Yoma 39b) and Sefaria links | English translation not identified. See §2.3. | Low |
| Qumran texts (Hebrew and English) | English translations not identified. See §2.4. | Low |

**Required action:** the author should state the translation for every quotation, or the site should use a single named translation.

### 2.2 Scripture: NRSV/NRSVue policy (from Friendship Press, `https://friendshippress.org/bible-licensing`)

Read by a web-fetch subagent; quotes as reported:

- The page says: "Except for the NRSV-CE, the NRSV is no longer available for new licenses or permission agreements." **This is a problem for the site.** It means that outside the free ("gratis") policy, a new permission cannot be obtained for the NRSV. Quotations need to fit the gratis policy or the translation has to change.
- **Gratis (fair-use) quotation limit:** "Up to 500 verses may be quoted in any form (written, visual, or audio) without charge." Conditions: the total must be "less than an entire book of the Bible", "less than 500 verses (total)", and "less than 25% percent of the total number of words in the work in which they are quoted".
- **Websites:** the page says, in one place, "The Fair Use Guidelines do not apply to Phone Applications, or other New Media Platforms (web sites, apps, etc.)." In another place it says "Use of the text on a website is subject to the Gratis Use Policy" and "Website usage requires special permission or a license if they exceed the gratis use policy." **The page is internally inconsistent on whether the gratis limit covers websites.** Do not rely on the gratis route without written confirmation.
- **Required designation:** "All quotations from the text must include the proper designation of the translation after the biblical citation." Example: "(Genesis 1:1, NRSVue)".
- **Required notice:** "A complete copyright notice should be included with all uses."

**Approximate verse count.** The article quotes roughly 100 distinct verses by my estimate from the references (Ezra 7:7–28 alone is 22 verses). I did not count exactly, so the number needs a script before publishing. The 500-verse cap is probably met. The 25%-of-words test and the website question are the real risks.

**Recommendation:**
1. Count the verses and words with a script, before publishing.
2. Ask the rights administrator (Petradi Rights Management, NCCrights@petradirights.com, the address on the page) to confirm in writing that the site's use is within the gratis policy. **The user must send that request.**
3. If confirmation is not obtained, the options are to change the translation for the quoted verses (which changes quoted text, so it is the user's decision, not a rewording), or to remove the quotations. Do not paraphrase the scripture to avoid the issue.
4. Public-domain translations (for example the King James Version) generally avoid the notice requirement. Verify the status for each translation and jurisdiction before swapping.

**Notices (exact wording from the page; use the one that matches each translation):**

- NRSVue: "Scripture quotations are taken from the New Revised Standard Version Updated Edition. Copyright © 2021 National Council of the Churches of Christ in the United States of America. Used by permission. All rights reserved worldwide."
- NRSV 1989: "Scripture quotations are from the New Revised Standard Version Bible, copyright © 1989 National Council of the Churches of Christ in the United States of America. Used by permission. All rights reserved worldwide."

### 2.3 Talmud and Sefaria

- The article links to Sefaria pages for Sanhedrin 43a, Yoma 39b and Rosh Hashanah 25a, and quotes Rosh Hashanah 25a (the "twenty-nine and a half days" passage) and Yoma 39b (the miracles stopping).
- Sefaria's guidance (search summary; `https://help.sefaria.org/hc/en-us/articles/18490043237148`) says that licences vary by edition: some are CC BY-SA, some are CC BY-NC, and classical texts are public domain. Each text has its own licence on its page ("About this Text").
- The Soncino translation status **could not be confirmed**.
- **Recommendation:** for each quoted Talmud passage, record the translation, the Sefaria licence shown on the page, and the attribution form. Add a credit line such as "English translation: [name], via Sefaria, [licence]." If a passage is CC BY-NC, the NonCommercial condition applies. If it is CC BY-SA, ShareAlike applies to any re-use of that translation. The quoted text is short. Confirm this before publishing.

### 2.4 Qumran / Dead Sea Scrolls text

- The Hebrew of the scrolls is ancient and is not itself under copyright, but the **IAA-controlled photographs of the scrolls are** (see §1.3).
- The **English translations** are not credited to any source. They are most likely a modern translation (the author's own, or a published one). If the translation is copyrighted, its owner needs to be credited, and permission may be required for a reproduction beyond short quotations. **Unknown; the author must say who translated them.**
- The article links to the Qumran lexicon site (`lexicon.qumran-digital.org`). Its reuse terms were not checked.
- Rashi and Seder Olam are paraphrased, not quoted. No licence issue arises from the paraphrase.

### 2.5 Quotation changes the author should decide (not reword)

These are **not** legal problems, but they change quoted text, and the content rules say not to reword article text. Flagged for the user's decision only:
- "(1290)" and "(1335)" are inserted inside the Daniel 12 quotation.
- Numbers 14:34 is quoted in two different wordings.
- The Nebuchadnezzar caption/heading/filename dates disagree (594 BCE / 605–594 BCE / "dated 590 BC").

---

## 3. Site-level obligations

### 3.1 NonCommercial (NC)

- Several images (rows 2, 3, 4, 7, 12, 14, 15) are under **CC BY-NC-SA 4.0**, and the NC term applies to the whole site's use of those images.
- Practical meaning for this site: **no advertising, sponsored content, affiliate links, or paid donations or subscriptions** unless the user has them reviewed first. A donation button can be a commercial use if it is tied to the site's content, so it should go to the user for review before it is added. The Creative Commons definition of NonCommercial is "not primarily intended for or directed towards commercial advantage or monetary compensation" (verify the definition on creativecommons.org; not checked through openlaw).
- Analytics, trackers and ads are already excluded by the plan. Keep it that way: an ad network would breach the NC term.

### 3.2 Privacy notice and cookies

- **Current state (verified in `index.html`):** the page loads Google Fonts from `fonts.googleapis.com` and `fonts.gstatic.com` (lines 111–113). Each visit therefore sends the visitor's IP address to Google. There are no cookies or analytics tags in the HTML.
- **Under GDPR Art. 3(2)**, the site is covered when it is offered to people in the EU, which is likely for a public website. Art. 13 requires the controller to give information when personal data are collected from the data subject. The information must include the controller's identity, the purposes and legal basis, recipients, retention, and the right to complain (Art. 13(1)(a), (c), (e); 13(2)(a), (b), (d)).
- **Self-hosting the fonts** (already in the plan, via `next/font`) removes the third-party request. Once that is done, the remaining processing is the **GitHub Pages server logs**, which record IP addresses for hosting. GitHub is the host. A short privacy note is still the safe course, because Art. 13 applies to the logs the controller can see and because the text costs nothing.
- **Consent banner:** not needed while the site is free of cookies and of anything that stores or accesses information on the visitor's device. PECR reg. 6 (openlaw, legislation.gov.uk) prohibits storing or gaining access to information in terminal equipment unless an exemption in Schedule A1 applies. **Check the code:** the light/dark theme must not be saved in `localStorage` or `sessionStorage` (or a cookie) unless the Schedule A1 exemption is confirmed. Simplest: follow the visitor's operating-system setting (`prefers-color-scheme`) with no storage. The Schedule A1 exemptions were not fetched; verify before adding any stored setting.
- **Conclusion:** no consent banner is required while the site stays tracker-free, has no cookies, and does not store anything on the device. Once self-hosted fonts and no storage are confirmed, a privacy note is required by good practice and recommended under Art. 13.

### 3.3 Accessibility statement

Recommended, not required (the plan agrees). A short statement helps readers who use assistive technology, and it fits the WCAG 2.2 AA target in the plan. The wording in §4 is ready to paste.

### 3.4 Content disclaimer (religious and opinion article)

The article is a religious and historical argument: a personal testimony, with apologetic and interpretive claims about prophecy. It presents Christian positions, Jewish sources, and scholarly sources in one argument. A short disclaimer helps the reader tell the author's opinion from the cited evidence. The wording is in §4.

The article contains claims about dated events that a reader may want to check. The disclaimer should direct the reader to the cited sources and not to present the conclusion as settled.

### 3.5 Author pseudonymity

- The author is "diatheke" in the meta tags (lines 9, 33) and in JSON-LD (lines 43–72). No real name, address, or contact detail appears in `index.html`.
- **No legal obligation** requires a real name on a personal, non-commercial article. The site must not claim credentials, expertise or institutional affiliation the author lacks. The article's own sentence "I'm an agnostic person…" presents the author as a non-academic, which is consistent with a pseudonym.
- **Decision for the user:** whether to publish a contact route. Any contact address exposes the author, and the plan says the site has none. Keep the current position unless the user chooses otherwise.

### 3.6 Site copyright and licence for the author's own text

- The site has **no licence statement** for the author's own text (verified: no `license` or `copyright` field in the HTML, meta or JSON-LD).
- **Decision for the user (the author's own choice):**
  1. "© diatheke. All rights reserved." — simplest, but it cannot be reconciled with reuse of the NC-licensed images, which is a separate matter.
  2. CC BY-NC-SA 4.0 for the author's text — consistent with the NC and SA images, and it is a common choice for this kind of site.
  3. CC BY-NC-ND 4.0 — restricts remixing.
  The licence applies to the author's words only. It does not change the licences of images or quotations.
- **Legal note:** the author's licence cannot override the images' licences, and it cannot cover the scripture (NRSV) or the IAA images.

---

## 4. Ready-to-paste deliverables

Text is in English and uses the article's own terms. Items marked **[DECIDE]** need the user's choice before use.

### 4.1 Site footer notice (for the existing footer, after the current line "By now I've accepted · Jesus is Lord")

```
This article is written by a pseudonymous author. It is a personal, non-commercial work. [CONFIRM WITH AUTHOR BEFORE USE: it is not affiliated with any church, university or museum.] Opinions in the article are the author's own. Historical and scriptural claims are presented with the sources cited in the text, and readers should check them. Images are credited where they appear and in the Credits & Licences page. The author's text is licensed under [DECIDE: CC BY-NC-SA 4.0 / All rights reserved]. Some images and quotations carry their own licences: see the Credits & Licences page. This site has no advertising, no analytics and no tracking cookies.
```

### 4.2 "Credits & Licences" page

Title: **Credits & Licences**

Intro (paste):

```
Every image on this site is credited where it appears. This page lists each image, its credit and its licence, and the scripture and text quotations. Where a licence requires it, the source link is given. Images marked "permission requested" or "under review" are subject to a pending request, and will be removed or re-credited if permission is refused.
```

Then one row per distinct image, using the credit line exactly as shown in the article (do not reword). Add the licence name and link where it is stated. Rows marked **[PERM]** must not be published until the permission is confirmed or the image is swapped (§1.4).

Template:

```
Image: [file name or title, as used in the article]
Section: [section name]
Credit: [exact credit line from the article]
Licence: [licence name and link, or "Permission requested from [rights holder]" or "Used under fair dealing (criticism/review)"]
Changes: [e.g. "Cropped and converted to WebP" or "Unchanged"]
```

Scripture notice (paste under the Credits & Licences page, see §4.3).

### 4.2-final (Credits & Licences page, intro and format)

Intro text (paste as is):

```
Every image on this site is credited where it appears. This page lists each image with its credit, the licence that applies, and the source link where one is given. Scripture and text quotations are listed below the images, with the translation and copyright notice for each.
```

Entry format (paste as is, then fill each entry from the article's own credit line):

```
Image: the file name or title used in the article
Section: the section where the image appears
Credit: the credit line exactly as shown in the article
Licence: the licence name and link where one is stated
Changes: any cropping or format conversion, or "Unchanged"
```

Note for the designer, not for the page: the entries come from the table in section 1.2, and each credit line is copied exactly.

### 4.3 Scripture copyright notice (exact wording; use the one that matches each translation)

For NRSVue quotations (the translation the Daniel 9 quote appears to use), add once, on the Credits & Licences page, and keep the translation designation after each citation (for example "(Daniel 9:24, NRSVue)"):

```
Scripture quotations are taken from the New Revised Standard Version Updated Edition. Copyright © 2021 National Council of the Churches of Christ in the United States of America. Used by permission. All rights reserved worldwide.
```

For NRSV 1989 quotations (if any remain):

```
Scripture quotations are from the New Revised Standard Version Bible, copyright © 1989 National Council of the Churches of Christ in the United States of America. Used by permission. All rights reserved worldwide.
```

For any other translation: **[DECIDE]**. The author must name it, and the publisher's notice must be copied from the publisher's own page. Do not guess a notice.

**Warning:** the "Used by permission" wording asserts a permission. Do not publish it until the rights position in §2.2 is confirmed in writing.

### 4.4 Short privacy note (for a "Privacy" link in the footer)

```
This site does not use analytics, advertising, tracking or cookies. It does not store anything on your device. Fonts are served from this site, not from a third party. The site is hosted on GitHub Pages. When you visit, GitHub's servers may record your IP address and the pages you request, for the operation and security of the service. This site does not link that information to you and does not share it. Questions about this note can be sent to [DECIDE: contact route, or "the author through the site" if none is added].
```

### 4.4-final (privacy note, for a "Privacy" link in the footer)

Paste as is:

```
This site does not use analytics, advertising or tracking, and it sets no cookies.

Theme: the site has a light and dark theme. If you choose light or dark, the site saves that choice in your browser's local storage, under the name "theme", so it is remembered on your next visit. If you leave the setting on "system", nothing is saved and the site follows your device's setting. You can remove the saved choice at any time by choosing "system" in the theme control, or by clearing this site's data in your browser.

Fonts are served from this site. No font request goes to a third party.

This site is hosted on GitHub Pages. When you visit, GitHub's servers may record your IP address and the pages you request, for the operation and security of the service. Those records are held by GitHub under its own privacy statement.
```

Note for the orchestrator, not part of the text: the "Fonts" sentence is true only once the self-hosting in §5 is in place. The legacy page still loads Google Fonts, and the Next.js app's `layout.tsx` and `ThemeToggle.tsx` write `theme` to `localStorage` only on an explicit light or dark choice, which is what the note describes.

### 4.5 Disclaimer (for the article, shown above the article or in the footer)

```
This article is a personal study by a pseudonymous author. It combines scripture, ancient sources and historical scholarship to argue for a conclusion of faith. It is not a statement by any church, academic institution or museum. Readers should weigh the evidence, consult the sources, and form their own view.
```

### 4.6 Accessibility statement (optional, recommended)

```
This site aims to meet WCAG 2.2 Level AA. If you find something that is hard to use or read, please tell the author [DECIDE: contact route]. Images include descriptive text; the credits for each image are listed on the Credits & Licences page.
```

---

## 5. Change checklist for the existing credit lines and site

These are additions, not rewording. The author's article text is not changed. Where a change would alter article text, it is marked **[DECIDE]**.

**Owner key:** **BE** = backend (scaffold, `app/`, `content/`, `scripts/`, fidelity allowlist). **DS** = designer (styling, the Credits page layout, footer styling).

- [ ] **BE** Add the footer notice (§4.1) after the existing footer line, and list it in `fidelity-allowlist.json` as an addition.
- [ ] **BE** Add the Credits & Licences page (§4.2) and list it in `fidelity-allowlist.json`.
- [ ] **BE** Add the scripture notice (§4.3) to the Credits page only, not to the article, once the rights position is confirmed.
- [ ] **BE** Add the privacy note (§4.4) as a separate page or footer link. **Do not** add it to the article body.
- [ ] **BE** Add the disclaimer (§4.5) in the footer or as an addition above the article.
- [ ] **BE** Self-host the fonts (already planned). Confirm no request goes to `fonts.googleapis.com` or `fonts.gstatic.com` (the current HTML lines 111–113 must be removed).
- [ ] **BE** Confirm no `localStorage`, `sessionStorage` or cookie is set by the theme or reveal code (PECR reg. 6, §3.2).
- [ ] **BE** Keep all 38 `<img>` tags and every credit line. For image rows 3 and 4 (Esarhaddon prisms), **add** a separate credit line per image, and keep the existing one (addition, not replacement).
- [ ] **BE** For the CC BY-SA 3.0 Cyrus Cylinder (row 13), keep the licence link to `creativecommons.org/licenses/by-sa/3.0/`.
- [ ] **BE** Add "cropped" or "converted to AVIF/WebP" wording, if the image is altered, as an addition under each image credit. Each CC licence requires indication of changes.
- [ ] **BE** Add a licence link for each CC image credit (the existing credit lines already link the licence in most cases; keep them).
- [ ] **BE** Do not ship the five unreferenced `evidence/` files to `public/` (§1.5).
- [ ] **DS** Make sure the credit lines, the Credits page and the footer keep their text in the design (no truncation of the credit text on mobile; the lightbox keeps the credit, as the plan requires).
- [ ] **DS** Show the licence and permission status visibly on each image in the lightbox (for example, a small "Licence" line), without changing the credit text.
- [ ] **[DECIDE]** Author's own text licence (§3.6).
- [ ] **[DECIDE]** Permission requests for PERM images, or a swap (§1.4).
- [ ] **[DECIDE]** Translation identification and the NRSV rights route (§2.2).
- [ ] **[DECIDE]** Whether to delete or keep the five unreferenced `evidence/` files (§1.5).
- [ ] **[DECIDE]** Any contact route (§3.5, §4.4, §4.6).

---

## 6. Risk register

Severity: how bad if it goes wrong. Likelihood: how likely a claim or complaint is. Scored **H / M / L**.

| # | Risk | Severity | Likelihood | Rating | Owner | What the user must do personally |
|---|---|---|---|---|---|---|
| R1 | IAA Dead Sea Scrolls images (rows 22–26) published without permission | H | M | **High** | User | **Yes:** email contact@deadseascrolls.org.il for permission. Or decide to swap or fair-deal (§1.4). |
| R2 | Israel Museum / IAA images (rows 5, 6, 19) published without permission | H | M | **High** | User | **Yes:** request permission from the Israel Museum or IAA. |
| R3 | NRSV/NRSVue quotations published outside the gratis policy, or with the website ambiguity unresolved | H | M | **High** | User | **Yes:** confirm the site's use in writing with Petradi Rights Management (NCCrights@petradirights.com), or change the quoted translation. |
| R4 | Megiddo Expedition images (rows 8–10) published without permission | M | M | Medium | User | **Yes:** request permission from the expedition or photographer (academia.edu). |
| R5 | CUL T-S 16.311 (Damascus Document) published on a permission statement that is not a licence | M | M | Medium | User | **Yes:** confirm the rights statement with CUL (genizah@lib.cam.ac.uk). |
| R6 | livius.org, lavia.org images (rows 1, 11, 16) published with no licence | M | M | Medium | User | **Yes:** ask for permission, or agree a swap with the author. |
| R7 | Esarhaddon prisms: the credit line covers two images, and the link on Prism A goes to the BM | L | M | Low-Medium | Backend | No. Separate the credits (§5). |
| R8 | Talmud/Sefaria translations used without knowing the licence (NC or SA) | M | M | Medium | User + Backend | Check each Sefaria "About this Text" licence (§2.3). |
| R9 | Qumran English translations used without credit (unidentified translator) | M | M | Medium | User | **Yes:** the author must name the translator; if copyrighted, permission may be needed. |
| R10 | Google Fonts loaded from Google's servers, transferring visitors' IPs (privacy) | M | H (it is happening now) | **High** | Backend | No. Self-host (already in plan). |
| R11 | Theme or UI code stores data on the device without the PECR exemption | M | L-M | Low-Medium | Backend | No. Check code (§3.2). |
| R12 | NonCommercial breached by ads, sponsorship, affiliate links or paid donations | H | L (only if added) | Low-Medium | User | **Yes:** no monetisation without review. |
| R13 | Unreferenced `evidence/` files published with no credit | L | L | Low | Backend | Decide to delete or keep (§1.5). |
| R14 | Scripture quotations altered without marking (the "(1290)" and "(1335)" insertions; Numbers 14:34 in two forms) | L | M | Low | User | **Yes:** the author decides whether to mark insertions with brackets. Not a rewording by me. |
| R15 | US-jurisdiction analysis missing (fair use, US case law not checked) | M | unknown | Medium | User | **Yes:** if the author or the site is US-based, get a US review. |
| R16 | Author's own text has no licence, leaving reuse unclear | L | M | Low | User | **Yes:** choose the licence (§3.6). |
| R17 | Pseudonymous author's identity exposed by a contact route | M | L | Low | User | **Yes:** decide whether to add any contact (§3.5). |

---

## 7. Decisions for the user

Listed for the orchestrator to relay. The user must decide or act on each.

1. **Permissions.** Send permission requests to IAA (contact@deadseascrolls.org.il), the Israel Museum or IAA (Tel Hadid, Pilate Stone), the Megiddo Expedition, CUL (Genizah Research Unit), and livius.org / lavia.org. Or choose a swap or removal for each (§1.4). **I cannot send emails.**
2. **NRSV route.** Ask Petradi Rights Management for written confirmation, or change the quoted translation for the affected verses (changes quoted text, so it is the user's decision).
3. **Author's text licence.** Choose one of the options in §3.6.
4. **Translator and translation identification.** Ask the author to name the translation for each quotation, including the Qumran English translations and the Talmud translations.
5. **Unreferenced evidence files.** Delete or keep (§1.5).
6. **Contact route.** Whether to add one (§3.5).
7. **Monetisation.** Confirm there will be no ads, sponsorship or paid donations without review (§3.1).
8. **Jurisdiction.** Whether a US review is needed (R15).

---

## 8. Limits of this review

- Image licences were checked against the site's credit lines and, for the IAA and Israel Museum, the IAA terms page. Most other licence claims were **not** checked at source (see §9).
- Two rights-holder pages could not be read (CUL image supply page redirected; CUDL record returned 403).
- No US or German case law was cited (openlaw searches failed).
- The scripture identification is by comparison with the NRSV family, not by the author's statement.
- This is not legal advice. A lawyer should review R1–R3 before publication.

---

## 9. Pre-launch verification list (checks I could not complete)

- [ ] Open each image's source page and record the licence (rows 2–4, 7, 12–15, 17, 18, 20). Commons: check the file page's licence template.
- [ ] Read the CUL Image Supply page and the CUDL rights statement for T-S 16.311.
- [ ] Read the Sefaria "About this Text" licence for each Talmud passage quoted.
- [ ] Read the Qumran lexicon site's reuse terms (`lexicon.qumran-digital.org`).
- [ ] Count verses and words of scripture quoted, and check the gratis policy's 25% test.
- [ ] Confirm the NRSV/NRSVue notice text against the current publisher page (`nrsvbibles.org` was named by a mirror as the current source).
- [ ] Confirm PECR Schedule A1 exemptions if any stored setting is added.
- [ ] Confirm the Creative Commons NonCommercial definition on creativecommons.org.

---

## 10. Summary for the orchestrator

**Required changes (by owner)**

- **Backend:** self-host fonts and remove the Google Fonts request (R10); add the footer notice, Credits & Licences page, privacy note and disclaimer as additions listed in `fidelity-allowlist.json`; separate the Esarhaddon credits; keep every image and credit line; do not publish the five unreferenced evidence files; confirm no storage on the device (R11); keep the licence link on each CC credit.
- **Designer:** layout for the Credits page, footer and lightbox credit line, with no truncation of credit text; visible licence/permission status on each image, without changing credit text.

**Decisions the user must make**

1. Permission requests (or swap/removal) for the IAA, Israel Museum, Megiddo, CUL, livius and lavia images (R1, R2, R4–R6).
2. NRSV route: written confirmation, or a change of quoted translation (R3).
3. Author's own text licence (R16).
4. Contact route and whether to add one (R17).
5. Unreferenced `evidence/` files: keep or delete (R13).
6. Monetisation: none without review (R12).
7. US review, if needed (R15).

**Blocked items:** none that stop the rebuild. The PERM images can be removed or swapped to unblock a build, but the article depends on them, so the decision matters.

---

## Status block (for PLAN.md)

- STATUS: done (audit and drafting). Items in §7 need the user's decisions or permissions before publishing.
- Files changed: `legal/LEGAL.md` (new). Nothing else edited.
- Checked: all 38 `<img>` tags and their credits in `index.html`; the 5 unreferenced `evidence/` files; Google Fonts requests in `index.html`; statute text via openlaw (CDPA s.30; PECR reg. 6; GDPR Art. 3 and 13; InfoSoc Art. 5(3)(d)); NRSV/NRSVue policy via a read of friendshippress.org; IAA terms via a read of deadseascrolls.org.il/terms.
- Not checked: individual image source pages (except as noted), CUL pages (301 and 403), Sefaria licence per passage, US and German case law (openlaw failures), Israeli copyright law.
- Open questions for the orchestrator: see §10 (decisions list) and §7.
