---
title: "AirDrop은 사진을 어떻게 보내고 전송 중에 무엇을 보호할까?"
date: 2026-12-07T00:00:00+09:00
classes: wide
toc: true
show_description: true
show_date: true
description: "블루투스와 Wi-Fi로 연결하는 AirDrop의 동작, TLS 암호화가 보호하는 범위, 사진의 위치 정보 공유 설정을 살펴봅니다."
canonical_url: https://choco0908.github.io/ios/airdrop-photo-security/
permalink: /ios/airdrop-photo-security/
categories:
  - iOS
tags:
  - AirDrop
  - 아이폰
  - TLS
  - 파일전송
  - 사진위치정보
---

카페에서 아이폰으로 사진을 보낸다고 해 보자. 그동안 옆자리 사람이 무선 신호를 기록하면 사진을 볼 수 있을까? 정상적으로 동작하는 AirDrop 연결에서는 사진이 TLS로 암호화된다. 주변에서 전송을 관찰하는 것만으로 사진을 복호화하기는 어렵다.

## 기기 탐색과 파일 전송

AirDrop은 주변 기기를 찾을 때 블루투스 저전력(BLE)을 사용한다. 파일을 보낼 때 가까운 기기끼리는 Apple의 기기 간 Wi-Fi를 쓴다. 공용 Wi-Fi나 공유기에 연결할 필요가 없다. Apple 플랫폼 보안 문서에 따르면 이 연결은 TLS로 암호화된다.

| 구간 | 쓰이는 기술 | 역할 |
| --- | --- | --- |
| 발견 | BLE | 주변에 AirDrop을 사용할 기기가 있는지 확인 |
| 근거리 전송 | 기기 간 Wi-Fi | 가까운 기기 사이에 파일을 보낼 연결 마련 |
| 전송 보호 | TLS | 연결을 통해 오가는 파일 내용 암호화 |

![AirDrop 기술 계층 도식. Bluetooth LE는 기기 탐색, AWDL과 Wi-Fi는 데이터 전송, TLS는 연결 암호화에 쓰인다.](/assets/images/life/20261207_airdrop_layers.png)

AirDrop의 근거리 통신을 기술별로 나눈 도식. Bluetooth LE는 별도의 탐색 경로다.

전송은 가까이 있는 두 기기에서 시작한다. 이후 Bluetooth 또는 Wi-Fi 범위를 벗어나도 인터넷으로 이어질 수 있다고 Apple은 안내한다. 아이폰에서 셀룰러 데이터 사용을 막으려면 **설정 → 일반 → AirDrop**에서 해당 옵션을 끄면 된다.

## 패킷을 기록해도 사진을 열기 어려운 이유

패킷에는 암호화된 데이터가 들어 있다. 전송 데이터는 연결에 사용된 키로 암호화된다. 이 키를 모르면 정상적으로 암호화된 데이터에서 원래 사진을 꺼내기 어렵다. 이 설명은 전송 중인 사진을 주변에서 수동으로 엿듣는 상황에 해당한다.

![송신자의 Hello World가 무선 구간에서 암호문으로 바뀌고 수신 기기에서 원래 문장으로 돌아오는 도식. 암호문은 가상의 예시다.](/assets/images/life/20261207_airdrop_tls.png)

가상의 암호문을 사용한 예시다. 전송 구간의 데이터와 양쪽 기기에서 읽는 원문을 비교해 보자.

수신 기기는 받은 파일을 열 수 있다. 수신자가 사진을 다시 공유하는 경우가 있다. 송신자가 이름이 비슷한 다른 기기를 골라 보내는 경우도 있다. TLS는 이때 사진의 유통을 제한하지 않는다. 붐비는 곳에서는 보낼 상대와 화면을 대조한 뒤 전송하는 편이 좋다.

## 수신 범위와 AirDrop 코드

수신 설정의 **연락처만**은 보내는 사람이 수신자의 연락처에 등록되어 있을 때 쓸 수 있다. Apple은 수신자의 연락처 카드에 송신자의 Apple 계정 이메일 주소나 전화번호가 포함되어야 한다고 안내한다.

연락처에 없는 사람에게 보낼 때 수신자는 **모든 사람에 대해 10분 동안**을 선택할 수 있다. 두 아이폰이 모두 iOS 26.2 이상이면 수신자 화면에 AirDrop 코드가 뜬다. 송신자는 그 코드를 입력해 상대와 전송을 진행한다. 파일 전송 연결에는 TLS가 적용된다.

## 사진 안에 들어 있는 위치 정보

전송이 안전하게 끝나도 사진 파일에는 촬영 위치 같은 메타데이터가 들어 있을 수 있다. 촬영 장소를 공개하고 싶지 않다면 사진 앱에서 먼저 항목을 선택한다. **공유 → 옵션 → 위치**를 끄면 된다. **모든 사진 데이터**를 켜면 편집 기록과 메타데이터를 포함한 원본을 공유할 수 있다.

## 공식 자료

- [Apple 플랫폼 보안의 AirDrop 보안 설명](https://support.apple.com/en-ie/guide/security-pdf/sec2261183f4/web)
- [iPhone 및 iPad에서 AirDrop을 사용하는 방법](https://support.apple.com/ko-kr/119857)
- [iPhone 사용 설명서의 근거리 AirDrop·셀룰러 설정](https://support.apple.com/ko-kr/guide/iphone/-iphcd8b9f0af/ios)
- [iPhone의 사진 공유 옵션](https://support.apple.com/ko-kr/guide/iphone/iphf28f17237/26/ios/26)
- [Apple의 사진 위치 메타데이터 관리 안내](https://support.apple.com/ko-kr/guide/personal-safety/ips0d7a5df82/web)

2026년 12월 7일 기준.
