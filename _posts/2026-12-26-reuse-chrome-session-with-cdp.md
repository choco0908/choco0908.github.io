---
title: "사람이 확인을 마친 Chrome 세션에 CDP로 연결해 페이지 제목을 읽은 경험"
date: 2026-12-26T10:00:00+09:00
categories: [Python]
tags: [Python, CDP, Chrome DevTools Protocol, Playwright, Selenium, requests, "403 Forbidden", Cloudflare]
description: "직접 Cloudflare 확인을 마친 Chrome에 Python 프로그램을 CDP로 연결해 페이지 제목을 읽은 방법을 정리했습니다. requests, 새 Selenium 브라우저와 세션이 어떻게 다른지도 살펴봅니다."
canonical_url: https://choco0908.github.io/python/reuse-chrome-session-with-cdp/
permalink: /python/reuse-chrome-session-with-cdp/
show_description: true
show_date: true
hide_date: false
classes: wide
header:
  teaser: /assets/images/python/20261226_CDP_01.png
---

![사람이 확인을 마친 Chrome에 CDP로 연결](/assets/images/python/20261226_CDP_01.webp)

웹페이지 주소를 등록하면 제목을 함께 읽어 오는 Python CLI 도구를 쓰고 있습니다. 이 도구의 등록 기능이 실행 중인 Chrome에 CDP(Chrome DevTools Protocol)로 연결해 제목을 읽도록 바꿨습니다.

요청을 꾸며 차단을 피하는 방식이 아닙니다. 제가 Chrome에서 직접 Cloudflare 확인을 마치면 프로그램이 그 브라우저 세션을 이어서 씁니다.

## 접속 방식별로 확인된 결과

등록 기능은 원래 `requests`로 HTML을 받아 제목 요소의 글자를 꺼내는 구조였습니다. `requests`로 요청했을 때 아래 오류가 출력된 적이 있습니다.

```text
403 Client Error: Forbidden
```

Selenium으로 새 브라우저를 자동 실행한 접속은 Cloudflare에 막혔습니다. 사람이 확인을 마친 Chrome에 CDP로 연결했을 때는 제목을 읽을 수 있었습니다.

| 접속 방식 | 사용한 세션 | 결과 |
| --- | --- | --- |
| `requests` | 브라우저와 별개인 HTTP 요청 | 403 Forbidden이 출력된 적 있음 |
| Selenium으로 띄운 새 브라우저 | 새로 만든 브라우저 세션 | Cloudflare에서 막힘 |
| CDP로 연결한 기존 Chrome | 직접 확인을 마친 세션 | 제목 읽기 성공 |

이 표는 방식별 결과를 모은 것이며 시도한 순서를 뜻하지 않습니다. 403의 정확한 원인과 이 오류가 CDP 방식으로 바꾼 계기였는지는 확인하지 못했습니다.

## 세 방식은 사용하는 세션이 다릅니다

![requests와 새 Selenium 브라우저는 확인을 마친 Chrome과 세션이 다름](/assets/images/python/20261226_CDP_02.webp)

`requests`는 Chrome과 별개로 동작하는 HTTP 클라이언트입니다. 같은 PC에서 Chrome으로 페이지를 잘 보고 있어도 그 쿠키와 세션 상태를 자동으로 가져오지 않습니다.

Selenium은 진짜 브라우저를 띄우지만 기본적으로 평소 쓰던 창이 아닌 새 세션으로 시작합니다. 제가 다른 Chrome 창에서 확인을 마쳤다는 정보가 새 브라우저에는 없을 수 있습니다. 두 방법 모두 사람이 확인을 마친 세션을 자동으로 이어받지는 않습니다.

## 등록 기능을 실행 중인 Chrome에 연결했습니다

CDP는 개발자 도구가 Chrome과 통신할 때 쓰는 프로토콜입니다. 외부 프로그램도 이 통로로 실행 중인 Chrome에 붙어 페이지를 열고 DOM을 읽을 수 있습니다.

프로젝트에는 실행 중인 Chrome에 연결하는 `--cdp-endpoint` 옵션이 있었습니다. 등록 기능에서도 이 옵션을 쓰도록 수정했습니다.

![Chrome 실행, 직접 확인, CDP 연결, 제목 읽기 순서](/assets/images/python/20261226_CDP_03.webp)

### 1. 디버깅 포트를 열고 Chrome을 실행합니다

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222 --user-data-dir="C:\chrome-cdp-profile"
```

Chrome 136부터는 기본 프로필 폴더에 `--remote-debugging-port`만 붙이면 옵션이 무시됩니다. `--user-data-dir`로 별도 폴더를 함께 지정해야 합니다. 평소 쓰던 프로필과 분리되므로 다음 단계의 확인도 이 창에서 해야 합니다.

### 2. 열린 Chrome에서 직접 확인을 마칩니다

이 창에서 대상 페이지에 접속해 Cloudflare 확인을 직접 완료합니다. 본문이 정상적으로 보이면 창을 닫지 않고 그대로 둡니다.

### 3. 프로그램을 그 Chrome에 연결합니다

아래는 핵심만 보이도록 Playwright로 다시 쓴 예시입니다. 주소와 선택자는 실제 값이 아닙니다.

```python
from playwright.sync_api import sync_playwright


def read_title(url: str, cdp_endpoint: str) -> str:
    with sync_playwright() as p:
        browser = p.chromium.connect_over_cdp(cdp_endpoint)
        context = browser.contexts[0]  # 이미 열려 있는 Chrome의 세션
        page = context.new_page()
        try:
            page.goto(url, wait_until="domcontentloaded")
            return page.locator("h1").first.inner_text().strip()
        finally:
            page.close()  # 새로 연 탭만 닫기


print(read_title("https://example.com/", "http://127.0.0.1:9222"))
```

눈여겨볼 곳은 `browser.contexts[0]`입니다. 여기서 `new_context()`를 부르면 쿠키를 공유하지 않는 새 세션이 생깁니다. 확인을 마친 세션을 이어서 쓰려면 이미 있는 컨텍스트를 골라야 합니다.

## 결과: 제목을 읽고 등록까지 끝났습니다

연결된 Chrome에서 페이지가 열렸고 프로그램이 제목 요소를 읽어 주소 등록을 마쳤습니다. 제목을 꺼내는 방법은 그대로 두고 페이지를 여는 주체를 `requests`에서 기존 Chrome으로 바꾼 셈입니다.

명령줄에서는 두 가지를 더 바꿨습니다.

- `--add`를 `--add-url`의 별칭으로 추가했습니다.
- 복사한 명령에 `https\://`처럼 불필요한 백슬래시가 섞이면 정리하도록 했습니다.

```python
import argparse

parser = argparse.ArgumentParser()
parser.add_argument("--add-url", "--add", dest="add_url")
parser.add_argument("--cdp-endpoint")
args = parser.parse_args()

if args.add_url:
    args.add_url = args.add_url.replace("\\:", ":")
```

## 한계와 유의점

이 방법은 Cloudflare 검사를 없애거나 건너뛰지 않습니다. 사람이 정상적으로 확인을 마친 세션을 이어서 쓸 뿐입니다. 세션이 만료되거나 사이트가 다시 확인을 요구하면 Chrome에서 절차를 다시 밟아야 할 수 있습니다.

디버깅 포트에 접근할 수 있는 프로그램은 그 Chrome을 조작할 수 있습니다. 주소는 `127.0.0.1`로 한정하고 외부에 포트를 열지 않는 편이 안전합니다. 작업이 끝나면 해당 Chrome도 닫아 두면 좋습니다.

자동으로 접근해도 되는 페이지인지 이용 약관과 접근 권한부터 확인해야 합니다. 허용된 범위라도 짧은 시간에 요청을 몰아 보내지 않아야 합니다.

## 403을 만났을 때 먼저 볼 것

![403 응답을 받았을 때 URL, 권한, 서버 정책, Cloudflare 확인 여부를 차례로 점검](/assets/images/python/20261226_CDP_04.webp)

403이 모두 Cloudflare 때문에 생기지는 않습니다. 잘못된 URL, 로그인이나 권한 부족, 서버의 자체 정책도 원인이 될 수 있습니다.

Cloudflare 확인 페이지가 응답으로 왔는지는 헤더로 알 수 있습니다. 공식 문서에 따르면 확인 페이지 응답에는 `cf-mitigated: challenge`가 붙습니다.

```python
import requests

response = requests.get("https://example.com/", timeout=10)
print(response.status_code, response.headers.get("cf-mitigated"))
```

값이 `challenge`라면 확인 페이지를 받은 것입니다. 값이 없다면 URL과 권한, 서버 정책을 함께 살펴보면 됩니다. 다만 헤더가 없다는 이유만으로 Cloudflare와 무관하다고 단정할 수는 없습니다.

접속이 거부된다면 어떤 요청이 어느 세션에서 거부되는지부터 확인해 보시기 바랍니다. 브라우저에서 정상적으로 접근할 수 있고 자동화도 허용된 페이지라면, 이미 확인을 마친 세션에 연결하는 방법을 검토해 볼 만합니다.

※ 출처: Chrome for Developers 원격 디버깅 스위치 변경 안내, Playwright Python BrowserType 문서, Cloudflare Challenge Page 응답 감지 문서

