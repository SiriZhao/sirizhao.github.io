import {icon} from './icons.mjs';

const repo='https://github.com/farion1231/cc-switch';
const link=(path,label)=>`<a class="text-link" href="${repo}/${path}" target="_blank" rel="noopener">${label}${icon('external',16)}</a>`;

export function openSource(l) {
  return `<section id="open-source" class="oss-card" aria-labelledby="oss-heading">
    <div class="oss-header">
      <h3 id="oss-heading">${icon('branch',21)}${l('Open source contributions','开源贡献')}</h3>
      <span class="oss-status">${l('PR submitted','已提交 PR')}</span>
    </div>
    <div class="oss-grid">
      <div>
        <h4>CC Switch · ${l('Qwen Token Plan','千问额度查询')}</h4>
        <p>${l('A CC Switch user wanted to check their Qwen quota at a glance. My patch puts the remaining quota, a reset countdown and a refresh button on the provider card.','有位用户想在 CC Switch 里直接看千问 Token Plan 还剩多少额度。我提交的改动把剩余额度、重置倒计时和刷新按钮放在了供应商卡片上。')}</p>
        <div class="oss-links">
          ${link('pull/11056',l('Pull request #11056','查看 PR #11056'))}
          ${link('issues/7484',l('Feature request #7484','需求讨论 #7484'))}
        </div>
      </div>
      <div class="oss-example">
        <div class="oss-keys" aria-hidden="true">
          <span>A<small>r1</small></span>${icon('right',17)}
          <span>B<small>r2</small></span>${icon('right',17)}
          <span>A<small>r3</small></span>
        </div>
        <p>${l('What if I switch from key A to B and back to A before the first query finishes? I give each change a revision number so the card can tell the two replies for A apart.','如果第一次查询还没结束，我就把密钥从 A 换成 B，又换回了 A 呢？我给每次切换都标上版本号，这样卡片就能分清两次查询 A 的结果。')}</p>
        ${link('pull/11056#discussion_r5071081174',l('Review discussion','查看评审讨论'))}
      </div>
    </div>
  </section>`;
}
