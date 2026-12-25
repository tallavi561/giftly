import { useSearchParams, useNavigate } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo.js';
import { useTexts } from '../i18n/index.js';

export default function ApproveRequestPage() {
  const t = useTexts();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const result = params.get('result');
  const error  = params.get('error');

  let icon = 'info';
  let iconClass = '';
  let heading = '';
  let message = '';
  let buttonLabel = t.approveRequest.toHome;

  if (error) {
    icon = 'error';
    iconClass = 'error';
    heading = t.approveRequest.errorTitle;
    message = error === 'notfound'
      ? t.approveRequest.notFound
      : t.approveRequest.failed;
  } else if (result === 'approved') {
    icon = 'check_circle';
    iconClass = 'success';
    heading = t.approveRequest.approvedTitle;
    message = t.approveRequest.approvedText;
    buttonLabel = t.approveRequest.toDashboard;
  } else if (result === 'rejected') {
    icon = 'cancel';
    iconClass = 'muted';
    heading = t.approveRequest.rejectedTitle;
    message = t.approveRequest.rejectedText;
    buttonLabel = t.approveRequest.toDashboard;
  } else {
    icon = 'help';
    iconClass = 'muted';
    heading = t.approveRequest.lostTitle;
    message = t.approveRequest.lostText;
  }

  return (
    <div className="approve-root">
      <BrandLogo />
      <main className="approve-card">
        <div className={`approve-icon ${iconClass}`}>
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>{icon}</span>
        </div>
        <h1>{heading}</h1>
        <p>{message}</p>
        <button className="login-submit-btn" onClick={() => navigate('/')}>{buttonLabel}</button>
        <div className="approve-footer">
          <span className="material-symbols-outlined" style={{ fontSize: 14 }}>info</span>
          {t.approveRequest.privacy}
        </div>
      </main>
    </div>
  );
}
