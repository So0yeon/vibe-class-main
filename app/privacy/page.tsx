import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";

export default function PrivacyPage() {
  return (
    <>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-24 pt-16 leading-[1.85] text-mist sm:px-6 [&_h2]:font-serif-kr [&_h2]:text-ivory">
        <Link
          href="/"
          className="mb-10 inline-block text-sm text-mist transition-colors hover:text-ivory"
        >
          ← Vibe Class 돌아가기
        </Link>

        <p className="eyebrow">Privacy Policy</p>
        <h1 className="mb-10 mt-3 font-serif-kr text-4xl font-bold text-ivory">
          개인정보처리방침
        </h1>

        <p className="mb-8">
          바이브클래스(이하 &ldquo;본 서비스&rdquo;)는 개인정보 보호법 제30조에
          따라 이용자의 개인정보를 보호하고 관련 고충을 처리하기 위하여 다음과
          같이 개인정보처리방침을 수립·공개합니다.
        </p>

        <h2 className="mt-8 mb-2 text-xl font-semibold">
          제1조(개인정보의 처리 목적)
        </h2>

        <p>
          본 서비스는 회원가입 없이 이용할 수 있으며, 이용자의 이름이나 연락처를
          요구하지 않습니다. 다만 다음 기능을 제공하기 위해 필요한 최소한의
          정보를 처리합니다.
        </p>

        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>댓글 작성·표시 및 작성자 본인의 댓글 삭제</li>
          <li>미니게임 주간 랭킹 표시 및 중복·도배 등록 방지</li>
          <li>조회수·좋아요·방문자 수 집계 및 서비스 이용 현황 파악</li>
        </ul>

        <h2 className="mt-8 mb-2 text-xl font-semibold">
          제2조(처리하는 정보 항목)
        </h2>

        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>
            댓글: 무작위 닉네임(기존 댓글은 작성 시 입력한 닉네임), 댓글 내용,
            작성 시각, 신고 횟수, 삭제용 비밀번호(선택, 알아볼 수 없도록 일방향
            암호화하여 저장)
          </li>
          <li>
            미니게임 랭킹(등록을 누른 경우에만): 게임 종류, 점수, 정해진 단어를
            조합한 무작위 닉네임, 등록 시각, 브라우저를 구분하기 위한 무작위
            식별값
          </li>
          <li>조회수·좋아요·방문자 수: 이용자를 구분하지 않는 합계 숫자</li>
        </ul>

        <p className="mt-3">
          관리자가 승인한 댓글과 닉네임은 누구나 볼 수 있으므로 이름, 학교,
          연락처 등 본인이나 다른 사람을 알아볼 수 있는 내용을 적지 말아 주세요.
        </p>

        <h2 className="mt-8 mb-2 text-xl font-semibold">
          제3조(보유 및 이용기간)
        </h2>

        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>
            댓글과 삭제용 비밀번호: 작성자 또는 운영자가 댓글을 삭제할 때까지
          </li>
          <li>
            미니게임 랭킹: 해당 주가 지나고 4주가 넘은 기록은 이후 새 기록이
            등록될 때 자동으로 삭제
          </li>
        </ul>

        <h2 className="mt-8 mb-2 text-xl font-semibold">
          제4조(개인정보의 제3자 제공)
        </h2>

        <p>
          본 서비스는 제2조의 정보를 제3자에게 제공하거나 판매하지 않습니다.
        </p>

        <h2 className="mt-8 mb-2 text-xl font-semibold">
          제5조(처리업무의 위탁)
        </h2>

        <p>
          본 서비스는 서비스 제공을 위하여 다음 업체를 이용합니다. 이 과정에서
          접속 기록(IP 주소, 브라우저 정보 등) 등 기술적 정보가 해당 업체에 의해
          처리될 수 있습니다.
        </p>

        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>Vercel Inc.: 웹사이트 호스팅 및 서버 운영</li>
          <li>Supabase Pte. Ltd.: 댓글·랭킹 등 데이터 저장</li>
          <li>Cloudflare, Inc.: 방문 통계 분석(Cloudflare Web Analytics)</li>
        </ul>

        <h3 className="mt-5 font-semibold text-ivory">국외 이전 안내</h3>
        <p className="mt-1">
          위 업체의 서버가 해외에 있어, 서비스 제공에 필요한 처리위탁·보관을
          위해 다음과 같이 정보가 국외로 이전됩니다. 정보는 이용자가 사이트에
          접속하거나 댓글·랭킹을 등록할 때 네트워크를 통해 전송됩니다.
        </p>
        <ul className="mt-3 list-disc space-y-3 pl-5">
          <li>
            Supabase Pte. Ltd. (privacy@supabase.com)
            <br />
            이전 국가: 인도(뭄바이)
            <br />
            이전 항목: 제2조의 댓글·랭킹 정보와 집계 숫자
            <br />
            목적 및 기간: 데이터 저장, 제3조의 보유기간까지
          </li>
          <li>
            Vercel Inc. (privacy@vercel.com)
            <br />
            이전 국가: 미국(접속 지역에 따라 한국 등 가까운 서버를 거칠 수 있음)
            <br />
            이전 항목: 접속 기록, 댓글·랭킹 등록 시 입력한 정보
            <br />
            목적 및 기간: 웹사이트 제공, 해당 업체의 정책에 따른 기간
          </li>
          <li>
            Cloudflare, Inc. (privacyquestions@cloudflare.com)
            <br />
            이전 국가: 미국 등 Cloudflare 서버 소재국
            <br />
            이전 항목: 방문한 페이지, 브라우저 정보 등 접속 정보
            <br />
            목적 및 기간: 방문 통계 분석, 해당 업체의 정책에 따른 기간
          </li>
        </ul>
        <p className="mt-3">
          댓글과 랭킹을 등록하지 않으면 해당 정보의 이전을 거부할 수 있으며, 이
          경우에도 수업자료와 미니게임은 그대로 이용할 수 있습니다. 방문 통계는
          브라우저의 추적·광고 차단 기능으로 거부할 수 있습니다. 접속 기록은
          웹사이트 제공에 꼭 필요하여, 이전을 원하지 않으면 사이트 이용을
          중단해야 합니다.
        </p>

        <h2 className="mt-8 mb-2 text-xl font-semibold">
          제6조(쿠키와 브라우저 저장소)
        </h2>

        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>조회수 중복 집계를 막는 쿠키: 1시간 보관</li>
          <li>
            랭킹 등록 시 브라우저를 구분하는 쿠키: 마지막 등록 후 7일 보관
          </li>
          <li>
            찜한 자료, 최근 본 자료, 바이비 꾸미기, 게임 최고 기록, 화면 설정
            등: 이용자의 브라우저에만 저장
          </li>
        </ul>

        <p className="mt-3">
          이용자는 브라우저 설정에서 쿠키와 저장된 데이터를 언제든지 삭제하거나
          거부할 수 있습니다. 이 경우에도 수업자료는 그대로 이용할 수 있습니다.
        </p>

        <h2 className="mt-8 mb-2 text-xl font-semibold">
          제7조(안전성 확보조치)
        </h2>

        <p>
          본 서비스는 HTTPS 보안 통신을 사용하고, 댓글 삭제용 비밀번호를 일방향
          암호화하여 저장하며, 비밀번호와 랭킹 식별값은 외부에서 조회할 수
          없도록 접근을 제한하고 있습니다.
        </p>

        <h2 className="mt-8 mb-2 text-xl font-semibold">
          제8조(만 14세 미만 아동의 개인정보 보호)
        </h2>

        <p>
          본 서비스는 만 14세 미만 아동에게 이름, 연락처 등 개인정보를 요구하지
          않습니다. 새 댓글과 미니게임 랭킹의 닉네임은 직접 입력할 수 없고
          정해진 단어의 조합만 사용합니다. 댓글 등에서 아동의 개인정보가
          확인되면 지체 없이 삭제합니다.
        </p>

        <h2 className="mt-8 mb-2 text-xl font-semibold">
          제9조(정보주체의 권리·의무)
        </h2>

        <p>
          이용자는 본인과 관련된 정보의 열람, 정정, 삭제, 처리정지를 요구할 수
          있습니다. 비밀번호를 정한 댓글은 직접 삭제할 수 있으며, 그 밖의
          댓글이나 랭킹 기록은 아래 연락처로 요청해 주시면 확인 후 조치합니다.
        </p>

        <h2 className="mt-8 mb-2 text-xl font-semibold">
          제10조(개인정보 보호책임자)
        </h2>
        <p>
          성명: 제수연
          <br />
          직위: 서비스 운영자
          <br />
          연락처: wptnwptn@sen.go.kr
        </p>

        <h2 className="mt-8 mb-2 text-xl font-semibold">
          제11조(개인정보처리방침의 변경)
        </h2>
        <p>
          본 개인정보처리방침은 2026년 12월 8일부터 적용됩니다. (이전 방침:
          2026년 6월 1일 ~ 2026년 12월 7일)
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
