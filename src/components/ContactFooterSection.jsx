import { useState } from 'react';
import { ArrowUp, Check, Copy } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { ambientAudio } from '../utils/ambientAudio';

export default function ContactFooterSection() {
  const [copied, setCopied] = useState(null);

  const copyValue = (key, value) => {
    navigator.clipboard?.writeText(value);
    ambientAudio.playCue('copy-success');
    setCopied(key);
    setTimeout(() => setCopied(null), 1800);
  };

  return (
    <footer id="contact" className="contact-imprint">
      <div className="container-1700 imprint-inner">
        <div className="imprint-top-grid">
          <h2 className="imprint-heading">合作与联系</h2>
          <p className="imprint-desc">
            商业产品三维表现、3D 动画资产制作与 AIGC生成相关内容合作，欢迎通过邮件或电话直接联系。
          </p>
        </div>

        <div className="imprint-contact-grid">
          <a
            href={`mailto:${PROFILE.email}`}
            data-cursor="contact"
            className="imprint-contact-col"
          >
            <span className="imprint-col-label">邮件</span>
            <div className="imprint-col-value-row">
              <span className="imprint-col-value">{PROFILE.email}</span>
            </div>
          </a>

          <button
            type="button"
            data-cursor="contact"
            className="imprint-contact-col"
            onClick={() => copyValue('phone', PROFILE.phone)}
          >
            <span className="imprint-col-label">电话</span>
            <div className="imprint-col-value-row">
              <span className="imprint-col-value tabular-nums">{PROFILE.phone}</span>
              <span className="imprint-col-action">
                {copied === 'phone' ? (
                  <>
                    <Check size={14} />
                    已复制
                  </>
                ) : (
                  <>
                    <Copy size={14} />
                    复制
                  </>
                )}
              </span>
            </div>
          </button>
        </div>
      </div>

      <div className="container-1700 imprint-footer-bar">
        <span>
          © {new Date().getFullYear()} {PROFILE.name} {PROFILE.wordmark}.
        </span>

        <div className="imprint-right-bar">
          <button
            type="button"
            className="imprint-back-top"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            顶部
            <ArrowUp size={13} />
          </button>
        </div>
      </div>
    </footer>
  );
}
