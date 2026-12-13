import { SITE_COPY } from '../content/catalog';

export function HorizonMonograph() {
  return <section className="folio" id="horizon" aria-labelledby="horizon-title">
    <div className="software">
      <h2 id="horizon-title">从曲库到房间</h2>
      <dl>
        <div>
          <dt>原生播控</dt>
          <dd>在同一个曲库里翻阅本地专辑与流媒体收藏。原生应用支持 120 Hz 交互，也能查看此刻的信号路径。</dd>
        </div>
        <div>
          <dt>实时音频系统</dt>
          <dd>精简常驻服务，把独立的处理核心留给音频调度，让曲目按原生采样率送至解码器。</dd>
        </div>
        <div>
          <dt>空间声学</dt>
          <dd>从书桌前的近场监听到耳机里的声场，借助声学建模，重现乐手之间的距离和房间的余响。</dd>
        </div>
      </dl>
    </div>
    <div className="horizon-note">
      <p>关于下一代</p>
      <p>把每一次物理进步，留给成熟的那一刻。</p>
    </div>
  </section>;
}

export function Colophon({ jump }: { jump: (index: number) => void }) {
  return <footer className="colophon">
    <p>{SITE_COPY.brand} <span>×</span> {SITE_COPY.secondaryBrand}</p>
    <div role="navigation" aria-label="画册章节">
      <a href="#gallery">器物</a>
      <a href="#craft">工艺</a>
      <a href="#cables">线材</a>
      <a href="#horizon">软件与未来</a>
    </div>
    <a href="#origin" onClick={e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      jump(0);
    }}>{SITE_COPY.backToTop}　↑</a>
  </footer>;
}
