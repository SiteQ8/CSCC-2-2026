# <img src="media/mark.svg" width="36" height="36" alt="" align="center"> CSCC-2:2026 Toolkit | أداة ضوابط الأنظمة الحساسة

![The year of one internet-facing system, then the register: an invented organisation marks a restore test as done and its date moves](media/film-en.gif)

Work through Saudi Arabia’s Critical Systems Cybersecurity Controls, system by system, with every deadline on one calendar.

**[Open it](https://siteq8.github.io/CSCC-2-2026/)** | [How it works](https://siteq8.github.io/CSCC-2-2026/about/en/) | [Film with controls](https://siteq8.github.io/CSCC-2-2026/about/film-en.mp4) | [بالعربية](#بالعربية)

The controls are CSCC-2:2026 of the National Cybersecurity Authority (NCA), which replaced the 2019 edition. The register runs in the browser in Arabic and English, and comes with an MCP server.

## How to use it

1. **Add a system.** The criteria for a critical system are on the NCA’s Haseen portal. Add each system that meets them, and say whether it is reached from the internet.
2. **Answer the 86 requirements.** Each one is summarised in both languages, with the evidence to prepare and its page in the NCA document. Four of them concern the organisation, and are answered once for all systems.
3. **Enter when each task was last done.** The controls repeat 14 tasks at a stated interval. The register works out the next date of each, and saves them as a calendar file.
4. **See what changed since 2019.** The two editions were compared control by control, including changes that the document does not list.
5. **Keep the result.** Print the report, export a table, or save the assessment as a file that the MCP server can read.

Everything stays in the browser. There is no account and no tracking.

![The deadlines tab in English: the year ahead by month, then each task with its last and next date](media/deadlines-en.png)

## How often the work comes back

| Interval | Tasks | Internet-facing system | Internal system |
| --- | --- | --- | --- |
| Every month | Risk register, vulnerability scan | 24 a year | 24 a year |
| Every month, or 3 months for an internal system | Security updates, vulnerability assessment and fixing | 24 | 8 |
| Every 3 months | Access review, restore test | 8 | 8 |
| Every 6 months | Hardening review, firewall rules, penetration test | 6 | 6 |
| Every year | Risk assessment, internal review, asset list, disaster recovery test | 4 | 4 |
| **Total** | | **66** | **50** |

The independent review falls every 3 years and is left out of the total. These are the longest intervals the controls allow.

## How the result is counted

The result is the share of requirements in place, out of those that apply. A requirement that is partly in place is not counted as done, and one that has no answer counts as a gap. The result is rounded down, so it reaches 100 only when nothing is left.

## Sources

| Source | Used for |
| --- | --- |
| [NCA, CSCC-2:2026](https://cdn.nca.gov.sa/api/public/cms/files/14828b9c-c1d5-4c6c-9b06-b6564f3ed17a_CSCC---2-2026-AR-.pdf) (Arabic) | Control numbers, titles, pages, intervals and ECC references |
| NCA, CSCC-1:2019 | The comparison between the editions |
| [CISO Assistant community library](https://github.com/intuitem/ciso-assistant-community) | A second check on the control numbers |
| ISO/IEC 27001:2022 and NIST CSF 2.0 | The crosswalk |

The NCA published this edition in Arabic, and no official English text was found. The summaries, the evidence, the English titles and the crosswalk are our own work. For compliance, rely on the NCA document. [NOTICE.md](NOTICE.md) has the details.

## MCP server

A read-only server with no dependencies. It works offline from the bundled data.

```json
{
  "mcpServers": {
    "cscc": { "command": "npx", "args": ["-y", "github:SiteQ8/CSCC-2-2026"] }
  }
}
```

| Tool | What it returns |
| --- | --- |
| `cscc_overview` | Domains, subdomains, counts and sources |
| `cscc_get` | One requirement, or all under a main control or subdomain |
| `cscc_search` | Requirements by word, in English or Arabic |
| `cscc_duties` | The repeated tasks and their intervals, by kind of system |
| `cscc_changes` | What changed between 2019 and 2026 |
| `cscc_crosswalk` | A subdomain to ISO 27001, NIST CSF 2.0 and the ECC, or the reverse |
| `cscc_report` | The result and gaps of a system in a saved assessment |
| `cscc_deadlines` | The dated tasks of a system in a saved assessment, most urgent first |

## Work on it

```sh
npm run build   # put docs/ together from data/
npm test        # the tests
```

Edit the files in `data/`, then build. The name and address of the tool are in `data/project.json`. The film is made from the live register by `node film/film.mjs`, which needs Playwright and ffmpeg.

The logo is in [media](media), for light and dark backgrounds, as SVG and PNG.

## بالعربية

<div dir="rtl">

![سنة نظام واحد متصل بالإنترنت، ثم جهة مختلقة تسجل في السجل أنها أنجزت اختبار الاستعادة فيتغير موعده](media/film-ar.gif)

سجل لضوابط الأمن السيبراني للأنظمة الحساسة في السعودية، تجيب عنها لكل نظام وترى مواعيدها في تقويم واحد.

**[افتحه](https://siteq8.github.io/CSCC-2-2026/)** | [شرحه](https://siteq8.github.io/CSCC-2-2026/about/) | [الفيلم](https://siteq8.github.io/CSCC-2-2026/about/film-ar.mp4)

الضوابط هي الإصدار CSCC-2:2026 من الهيئة الوطنية للأمن السيبراني وقد حل محل إصدار 2019، ويعمل السجل في المتصفح بالعربية والإنجليزية ومعه خادم MCP.

### كيف تستخدمه

1. أضف كل نظام تنطبق عليه المعايير المنشورة في بوابة حصين التابعة للهيئة، وحدد هل هو متصل بالإنترنت أو داخلي.
2. أجب عن المتطلبات وعددها 86، ومع كل متطلب ملخصه والدليل الذي تجهزه ورقم صفحته في وثيقة الهيئة، وأربعة منها تخص الجهة فتجيب عنها مرة واحدة لكل الأنظمة.
3. اكتب متى أنجزت كل مهمة متكررة آخر مرة، وهي 14 مهمة لها مدد محددة، فيحسب السجل موعدها التالي وتحفظ المواعيد في تقويمك.
4. راجع ما تغير عن إصدار 2019، فقد قورن الإصداران ضابطا ضابطا ومن الفروق ما لم تذكره الوثيقة في ملاحقها.
5. اطبع التقرير أو احفظ التقييم في ملف يقرؤه خادم MCP.

ويبقى ما تكتبه في متصفحك، فلا حساب ولا تتبع.

![تبويب المواعيد، وفيه السنة القادمة شهرا شهرا ثم كل مهمة وموعدها](media/deadlines-ar.png)

### كم مرة يعود العمل

| المدة | المهام | متصل بالإنترنت | داخلي |
| --- | --- | --- | --- |
| كل شهر | سجل المخاطر وفحص الثغرات | 24 في السنة | 24 في السنة |
| كل شهر، وكل 3 أشهر للنظام الداخلي | التحديثات الأمنية وتقييم الثغرات ومعالجتها | 24 | 8 |
| كل 3 أشهر | مراجعة الصلاحيات واختبار الاستعادة | 8 | 8 |
| كل 6 أشهر | مراجعة التحصين وقواعد جدار الحماية واختبار الاختراق | 6 | 6 |
| كل سنة | تقييم المخاطر والمراجعة الداخلية وقائمة الأصول واختبار التعافي | 4 | 4 |
| **المجموع** | | **66** | **50** |

أما المراجعة المستقلة فكل 3 سنوات ولا تدخل في المجموع، وهذه المدد هي أطول ما تسمح به الضوابط.

### كيف تحسب النتيجة

النتيجة هي نسبة المتطلبات المطبقة من التي تنطبق على النظام، ولا يحسب المطبق جزئيا مطبقا، وما لم تجب عنه يعد ناقصا، ولا تصل النتيجة إلى 100 إلا إذا لم يبق شيء.

### المصدر

الضوابط ملك للهيئة الوطنية للأمن السيبراني، وأرقامها وعناوينها وصفحاتها ومددها من [وثيقتها الرسمية](https://cdn.nca.gov.sa/api/public/cms/files/14828b9c-c1d5-4c6c-9b06-b6564f3ed17a_CSCC---2-2026-AR-.pdf)، أما الملخصات والأدلة والمقابلة مع المعايير الدولية فمن عملنا، والمرجع في الالتزام هو نص الهيئة.

</div>

## In my textbook

<a href="https://cyberingulf.3li.info/"><img src="media/books-en.webp" width="280" align="right" alt="The two books standing side by side, the English textbook in front and the Arabic reference behind it"></a>

The Saudi controls, this edition among them, are part of the chapters on governance and on laws in my textbook, [Cybersecurity in the Gulf](https://cyberingulf.3li.info/). The controls underneath these ones, the ECC-2:2024, have a register of their own: [Rawshan](https://rawshan.3li.info/).

This is the work of [Ali AlEnezi](https://3li.info), a senior security architect in Kuwait. [My other tools](https://github.3li.info/)

<br clear="both">

## License

MIT. The controls belong to the NCA. See [LICENSE](LICENSE) and [NOTICE.md](NOTICE.md).
