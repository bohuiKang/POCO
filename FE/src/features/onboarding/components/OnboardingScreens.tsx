
import { useState } from 'react';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { User, ChevronRight, Check, Building2, Wallet, CreditCard } from 'lucide-react';
import type { Screen } from '@/shared/lib/store';

interface ScreenProps {
  onNavigate: (screen: Screen) => void;
}

// 1. Welcome Screen
export function WelcomeScreen({ onNavigate }: ScreenProps) {
  return (
    <div className="h-full flex flex-col px-6 pt-20 pb-8">
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <div className="w-20 h-20 rounded-full bg-[var(--toss-blue-light)] flex items-center justify-center mb-8">
          <Wallet className="w-10 h-10 text-[var(--toss-blue)]" />
        </div>
        <h1 className="text-2xl font-bold text-[var(--toss-gray-900)] mb-3 text-balance">
          당신의 소비를<br />관리해드립니다
        </h1>
        <p className="text-[var(--toss-gray-500)] text-base">
          똑똑한 예산 관리의 시작
        </p>
      </div>
      <Button
        onClick={() => onNavigate('profile-input')}
        className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
      >
        시작하기
      </Button>
    </div>
  );
}

// 2. Profile Input Screen
export function ProfileInputScreen({ onNavigate }: ScreenProps) {
  const [name, setName] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [phone, setPhone] = useState('');

  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1">
        <div className="flex justify-center mb-8">
          <div className="w-20 h-20 rounded-full bg-[var(--toss-gray-100)] flex items-center justify-center">
            <User className="w-10 h-10 text-[var(--toss-gray-400)]" />
          </div>
        </div>
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-8 text-center">
          기본 정보를 입력해주세요
        </h1>
        <div className="space-y-4">
          <div>
            <label className="text-sm text-[var(--toss-gray-600)] mb-2 block">이름</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="이름을 입력해주세요"
              className="h-14 rounded-xl bg-[var(--toss-gray-50)] border-0 text-base"
            />
          </div>
          <div>
            <label className="text-sm text-[var(--toss-gray-600)] mb-2 block">생년월일</label>
            <Input
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              placeholder="YYYY.MM.DD"
              className="h-14 rounded-xl bg-[var(--toss-gray-50)] border-0 text-base"
            />
          </div>
          <div>
            <label className="text-sm text-[var(--toss-gray-600)] mb-2 block">휴대폰 번호</label>
            <Input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="010-0000-0000"
              className="h-14 rounded-xl bg-[var(--toss-gray-50)] border-0 text-base"
            />
          </div>
        </div>
      </div>
      <Button
        onClick={() => onNavigate('pin-setup')}
        className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
      >
        다음
      </Button>
    </div>
  );
}

// 3. PIN Setup Screen
export function PinSetupScreen({ onNavigate }: ScreenProps) {
  const [pin, setPin] = useState('');

  const handleKeyPress = (num: string) => {
    if (pin.length < 6) {
      const newPin = pin + num;
      setPin(newPin);
      if (newPin.length === 6) {
        setTimeout(() => onNavigate('terms-agreement'), 300);
      }
    }
  };

  const handleDelete = () => {
    setPin(pin.slice(0, -1));
  };

  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-4">
      <div className="flex-1 flex flex-col items-center">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
          간편 인증 등록
        </h1>
        <p className="text-[var(--toss-gray-500)] mb-12">
          비밀번호 6자리를 입력해주세요
        </p>
        <div className="flex gap-3 mb-12">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full ${
                i < pin.length ? 'bg-[var(--toss-blue)]' : 'bg-[var(--toss-gray-200)]'
              }`}
            />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((key, i) => (
          <button
            key={i}
            onClick={() => {
              if (key === 'del') handleDelete();
              else if (key) handleKeyPress(key);
            }}
            className={`h-16 rounded-2xl text-2xl font-medium flex items-center justify-center ${
              key ? 'active:bg-[var(--toss-gray-100)]' : ''
            }`}
          >
            {key === 'del' ? (
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M19 5H9l-6 7 6 7h10a2 2 0 002-2V7a2 2 0 00-2-2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M15 9l-4 4m0-4l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            ) : (
              key
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

// 4. Terms Agreement Screen
export function TermsAgreementScreen({ onNavigate }: ScreenProps) {
  const [allChecked, setAllChecked] = useState(false);
  const [terms, setTerms] = useState([false, false, false]);

  const handleAllCheck = () => {
    const newValue = !allChecked;
    setAllChecked(newValue);
    setTerms(terms.map(() => newValue));
  };

  const handleTermCheck = (index: number) => {
    const newTerms = [...terms];
    newTerms[index] = !newTerms[index];
    setTerms(newTerms);
    setAllChecked(newTerms.every(Boolean));
  };

  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
          약관에 동의해주세요
        </h1>
        <p className="text-[var(--toss-gray-500)] mb-8">
          서비스 이용을 위해 동의가 필요해요
        </p>

        <div
          onClick={handleAllCheck}
          className="flex items-center gap-3 p-4 bg-[var(--toss-gray-50)] rounded-2xl mb-4 cursor-pointer"
        >
          <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
            allChecked ? 'bg-[var(--toss-blue)]' : 'bg-[var(--toss-gray-200)]'
          }`}>
            {allChecked && <Check className="w-4 h-4 text-white" />}
          </div>
          <span className="font-semibold">전체 동의하기</span>
        </div>

        <div className="space-y-3">
          {[
            { title: '마이데이터 서비스 이용 동의', required: true },
            { title: '오픈뱅킹 서비스 이용 동의', required: true },
            { title: '개인정보 수집 및 이용 동의', required: true },
          ].map((term, index) => (
            <div
              key={index}
              onClick={() => handleTermCheck(index)}
              className="flex items-center justify-between p-4 bg-white border border-[var(--toss-gray-200)] rounded-2xl cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                  terms[index] ? 'bg-[var(--toss-blue)]' : 'bg-[var(--toss-gray-200)]'
                }`}>
                  {terms[index] && <Check className="w-4 h-4 text-white" />}
                </div>
                <span className="text-[var(--toss-gray-800)]">{term.title}</span>
                {term.required && (
                  <span className="text-xs text-[var(--toss-blue)]">필수</span>
                )}
              </div>
              <ChevronRight className="w-5 h-5 text-[var(--toss-gray-400)]" />
            </div>
          ))}
        </div>
      </div>
      <Button
        onClick={() => onNavigate('account-selection')}
        disabled={!allChecked}
        className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90 disabled:bg-[var(--toss-gray-200)]"
      >
        동의하고 계속하기
      </Button>
    </div>
  );
}

// 5. Account Selection Screen
export function AccountSelectionScreen({ onNavigate }: ScreenProps) {
  const [selected, setSelected] = useState<string[]>([]);

  const banks = [
    { id: 'kb', name: 'KB국민' },
    { id: 'shinhan', name: '신한' },
    { id: 'woori', name: '우리' },
    { id: 'hana', name: '하나' },
    { id: 'nh', name: 'NH농협' },
    { id: 'ibk', name: 'IBK기업' },
    { id: 'kakao', name: '카카오뱅크' },
    { id: 'toss', name: '토스뱅크' },
  ];

  const toggleBank = (id: string) => {
    setSelected(prev =>
      prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id]
    );
  };

  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
          주로 사용하는 계좌를<br />선택해주세요
        </h1>
        <p className="text-[var(--toss-gray-500)] mb-8">
          연동할 금융기관을 선택해주세요
        </p>

        <div className="grid grid-cols-4 gap-3">
          {banks.map(bank => (
            <button
              key={bank.id}
              onClick={() => toggleBank(bank.id)}
              className={`aspect-square rounded-2xl flex flex-col items-center justify-center gap-2 transition-all ${
                selected.includes(bank.id)
                  ? 'bg-[var(--toss-blue-light)] border-2 border-[var(--toss-blue)]'
                  : 'bg-[var(--toss-gray-50)] border-2 border-transparent'
              }`}
            >
              <Building2 className={`w-6 h-6 ${
                selected.includes(bank.id) ? 'text-[var(--toss-blue)]' : 'text-[var(--toss-gray-400)]'
              }`} />
              <span className={`text-xs font-medium ${
                selected.includes(bank.id) ? 'text-[var(--toss-blue)]' : 'text-[var(--toss-gray-600)]'
              }`}>
                {bank.name}
              </span>
            </button>
          ))}
        </div>
      </div>
      <Button
        onClick={() => onNavigate('auth-method')}
        disabled={selected.length === 0}
        className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90 disabled:bg-[var(--toss-gray-200)]"
      >
        다음
      </Button>
    </div>
  );
}

// 6. Auth Method Selection Screen
export function AuthMethodScreen({ onNavigate }: ScreenProps) {
  const authMethods = [
    { id: 'kakao', name: '카카오 인증서', icon: '🟡' },
    { id: 'naver', name: '네이버 인증서', icon: '🟢' },
    { id: 'pass', name: 'PASS 인증', icon: '🔵' },
  ];

  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
          본인인증 방식을<br />선택해주세요
        </h1>
        <p className="text-[var(--toss-gray-500)] mb-8">
          금융정보 연동을 위해 필요해요
        </p>

        <div className="space-y-3">
          {authMethods.map(method => (
            <button
              key={method.id}
              onClick={() => onNavigate('auth-confirm')}
              className="w-full flex items-center gap-4 p-5 bg-white border border-[var(--toss-gray-200)] rounded-2xl hover:border-[var(--toss-blue)] transition-colors"
            >
              <span className="text-2xl">{method.icon}</span>
              <span className="font-medium text-[var(--toss-gray-800)]">{method.name}</span>
              <ChevronRight className="w-5 h-5 text-[var(--toss-gray-400)] ml-auto" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// 7. Auth Confirm Screen
export function AuthConfirmScreen({ onNavigate }: ScreenProps) {
  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
          본인 인증
        </h1>
        <p className="text-[var(--toss-gray-500)] mb-8">
          선택하신 인증서로 본인인증을 진행합니다
        </p>

        <div className="p-6 bg-[var(--toss-gray-50)] rounded-2xl text-center">
          <div className="text-4xl mb-4">🟡</div>
          <p className="font-semibold text-[var(--toss-gray-800)]">카카오 인증서</p>
          <p className="text-sm text-[var(--toss-gray-500)] mt-2">
            카카오톡에서 인증을 진행해주세요
          </p>
        </div>
      </div>
      <Button
        onClick={() => onNavigate('loading')}
        className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
      >
        인증하기
      </Button>
    </div>
  );
}

// 8. Loading Screen
export function LoadingScreen({ onNavigate }: ScreenProps) {
  return (
    <div className="h-full flex flex-col items-center justify-center px-6">
      <div className="w-40 h-40 bg-[var(--toss-blue-light)] rounded-3xl flex flex-col items-center justify-center mb-8 animate-pulse">
        <div className="w-12 h-12 border-4 border-[var(--toss-blue)] border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-[var(--toss-blue)] font-semibold">연동중...</p>
      </div>
      <p className="text-[var(--toss-gray-500)] text-center">
        금융 정보를 안전하게 연동하고 있어요<br />
        잠시만 기다려주세요
      </p>
      <button
        onClick={() => onNavigate('additional-info-1')}
        className="mt-8 text-[var(--toss-gray-400)] text-sm underline"
      >
        (개발용: 다음으로)
      </button>
    </div>
  );
}

// 9. Additional Info 1 Screen
export function AdditionalInfo1Screen({ onNavigate }: ScreenProps) {
  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
          본인 확인을 진행해주세요
        </h1>
        <p className="text-[var(--toss-gray-500)] mb-8">
          추가 정보가 필요해요
        </p>

        <div className="space-y-4">
          <div>
            <label className="text-sm text-[var(--toss-gray-600)] mb-2 block">이름</label>
            <Input
              placeholder="이름을 입력해주세요"
              className="h-14 rounded-xl bg-[var(--toss-gray-50)] border-0 text-base"
            />
          </div>
          <div>
            <label className="text-sm text-[var(--toss-gray-600)] mb-2 block">주민등록번호 앞자리</label>
            <Input
              placeholder="YYMMDD"
              className="h-14 rounded-xl bg-[var(--toss-gray-50)] border-0 text-base"
            />
          </div>
          <div>
            <label className="text-sm text-[var(--toss-gray-600)] mb-2 block">주민등록번호 뒷자리 첫번째</label>
            <Input
              placeholder="0"
              maxLength={1}
              className="h-14 rounded-xl bg-[var(--toss-gray-50)] border-0 text-base"
            />
          </div>
        </div>
      </div>
      <Button
        onClick={() => onNavigate('additional-info-2')}
        className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
      >
        다음
      </Button>
    </div>
  );
}

// 10. Additional Info 2 Screen
export function AdditionalInfo2Screen({ onNavigate }: ScreenProps) {
  return (
    <div className="h-full flex flex-col px-6 pt-16 pb-8">
      <div className="flex-1">
        <h1 className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
          추가 정보를 입력해주세요
        </h1>
        <p className="text-[var(--toss-gray-500)] mb-8">
          보안 검증을 위해 필요해요
        </p>

        <div className="space-y-4">
          <div>
            <label className="text-sm text-[var(--toss-gray-600)] mb-2 block">계좌번호</label>
            <Input
              placeholder="계좌번호를 입력해주세요"
              className="h-14 rounded-xl bg-[var(--toss-gray-50)] border-0 text-base"
            />
          </div>
          <div>
            <label className="text-sm text-[var(--toss-gray-600)] mb-2 block">계좌 비밀번호</label>
            <Input
              type="password"
              placeholder="4자리"
              maxLength={4}
              className="h-14 rounded-xl bg-[var(--toss-gray-50)] border-0 text-base"
            />
          </div>
          <div>
            <label className="text-sm text-[var(--toss-gray-600)] mb-2 block">보안 검증 코드</label>
            <Input
              placeholder="6자리 숫자"
              maxLength={6}
              className="h-14 rounded-xl bg-[var(--toss-gray-50)] border-0 text-base"
            />
          </div>
        </div>
      </div>
      <Button
        onClick={() => onNavigate('mydata-complete')}
        className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
      >
        확인
      </Button>
    </div>
  );
}

// 11. MyData Complete Screen
export function MyDataCompleteScreen({ onNavigate }: ScreenProps) {
  return (
    <div className="h-full flex flex-col items-center justify-center px-6">
      <div className="w-48 h-48 bg-[var(--toss-blue-light)] rounded-3xl flex flex-col items-center justify-center mb-8">
        <div className="w-16 h-16 bg-[var(--toss-blue)] rounded-full flex items-center justify-center mb-4">
          <Check className="w-8 h-8 text-white" />
        </div>
        <p className="text-lg font-bold text-[var(--toss-blue)]">연동 완료!</p>
      </div>
      <p className="text-xl font-bold text-[var(--toss-gray-900)] mb-2">
        6개의 계좌가 연동되었어요
      </p>
      <p className="text-[var(--toss-gray-500)] text-center mb-8">
        이제 소비를 똑똑하게 관리해보세요
      </p>
      <Button
        onClick={() => onNavigate('budget-input')}
        className="w-full h-14 rounded-2xl text-base font-semibold bg-[var(--toss-blue)] hover:bg-[var(--toss-blue)]/90"
      >
        예산 설정하러 가기
      </Button>
    </div>
  );
}
