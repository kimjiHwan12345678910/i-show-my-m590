import React, { useState } from 'react';
import { Globe, Download, FileText, X } from 'lucide-react';

interface TopDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TopDrawer: React.FC<TopDrawerProps> = ({ isOpen, onClose }) => {
  const [showCredits, setShowCredits] = useState(false);

  return (
    // TODO: Replace with GitHub repository link/path
    <div
      className={`overflow-hidden transition-drawer bg-[#D6F5F0] text-black border-b border-black/10 dark:border-white/10 ${
        isOpen ? 'max-h-[1200px] opacity-100 py-6' : 'max-h-0 opacity-0 py-0'
      }`}
      style={{
        transitionDuration: '1000ms',
        transitionTimingFunction: 'cubic-bezier(0.1, 0.1, 0.09, 1.01)',
      }}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-semibold px-2 py-0.5 bg-black text-white dark:bg-white dark:text-black rounded">
                공식 소프트웨어 &amp; 지원
              </span>
              <span className="text-xs font-medium text-black/70">
                Logitech Options+ 최신 업데이트 사용 가능
              </span>
            </div>
            <h3 className="text-xl font-bold tracking-tight text-black">
              M590 / M585 멀티 디바이스 사일런트 마우스 퀵 가이드
            </h3>
            <p className="mt-1 text-sm text-black/80 max-w-2xl">
              Easy-Switch™ 듀얼 페어링, Flow 크로스 컴퓨터 제어, Smart Actions 매크로 기능을 갖춘 무선 무소음 마우스입니다.
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-black/10 transition-colors text-black"
            aria-label="서랍 닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <a
            href="https://www.logitech.com/ko-kr/software/logi-options-plus"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white/80 hover:bg-white dark:bg-black/30 p-4 rounded-xl border border-black/10 flex items-center gap-3 transition-all hover:-translate-y-0.5"
          >
            <div className="p-2.5 rounded-lg bg-black text-white shrink-0">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-black/60">소프트웨어 다운로드 ↗</p>
              <p className="text-sm font-bold text-black">Logi Options+</p>
              <p className="text-xs text-black/70">Windows &amp; macOS 지원</p>
            </div>
          </a>

          <a
            href="https://www.logitech.com/ko-kr"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white/80 hover:bg-white dark:bg-black/30 p-4 rounded-xl border border-black/10 flex items-center gap-3 transition-all hover:-translate-y-0.5"
          >
            <div className="p-2.5 rounded-lg bg-black text-white shrink-0">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-black/60">공식 웹사이트 바로가기 ↗</p>
              <p className="text-sm font-bold text-black">로지텍 공식 사이트</p>
              <p className="text-xs text-black/70">Logitech Korea 공식 홈페이지</p>
            </div>
          </a>

          <a
            href="https://www.logitech.com/assets/65235/3/m585-m590-silent.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-white/80 hover:bg-white dark:bg-black/30 p-4 rounded-xl border border-black/10 flex items-center gap-3 transition-all hover:-translate-y-0.5"
          >
            <div className="p-2.5 rounded-lg bg-black text-white shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-black/60">제품 사용 가이드 (PDF) ↗</p>
              <p className="text-sm font-bold text-black">M590 공식 설명서</p>
              <p className="text-xs text-black/70">M585 / M590 Silent 매뉴얼</p>
            </div>
          </a>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => setShowCredits((prev) => !prev)}
            aria-expanded={showCredits}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              showCredits
                ? 'bg-white text-black border border-black/20'
                : 'bg-black text-white hover:opacity-85'
            }`}
          >
            Credits
          </button>
        </div>

        <div
          aria-hidden={!showCredits}
          className={`overflow-hidden transition-all rounded-xl bg-white/90 border-black/10 text-xs text-black px-4 ${
            showCredits
              ? 'max-h-[520px] opacity-100 mt-3 py-4 border pointer-events-auto'
              : 'max-h-0 opacity-0 mt-0 py-0 border-0 pointer-events-none'
          }`}
          style={{
            transitionDuration: '1000ms',
            transitionTimingFunction: 'cubic-bezier(0.1, 0.1, 0.09, 1.01)',
          }}
        >
          <div className="flex items-center justify-between mb-2">
            <strong>Credits &amp; 사이트 안내</strong>
            <button
              type="button"
              onClick={() => setShowCredits(false)}
              aria-label="Credits 닫기"
              tabIndex={showCredits ? 0 : -1}
              className="px-2 py-0.5 rounded hover:bg-black/5"
            >
              ✕
            </button>
          </div>
          <ul className="list-disc pl-5 space-y-1.5 leading-relaxed text-black/85">
            <li>logo 및 M590 마우스 이미지는 Ai를 활용하지 않은 이미지 입니다.</li>
            <li>해당 웹사이트의 3D 모델은 Blender를 이용하여 제작되었습니다.</li>
            <li>해당 웹사이트는 Google Ai Studio를 활용해 제작되었습니다.</li>
            <li>해당 웹사이트는 학생 연구 및 과제 제출용으로 비공식 페이지입니다.</li>
            <li>해당 웹사이트는 비상업용 목적으로 제작되었습니다.</li>
            <li>해당 웹사이트의 모든 문구는 Logitech의 공식 입장과 관계 없음을 알려드립니다.</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
