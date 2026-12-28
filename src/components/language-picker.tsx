import { useI18n } from '@/lib/i18n';

import { Button, Row } from './ui';

const LANGUAGES = [
  ['zh', '中文'],
  ['en', 'English'],
  ['ar', 'العربية'],
] as const;

export function LanguagePicker() {
  const { language, setLanguage } = useI18n();
  return (
    <Row>
      {LANGUAGES.map(([code, name]) => (
        <Button
          key={code}
          label={name}
          variant={language === code ? 'primary' : 'secondary'}
          onPress={() => setLanguage(code)}
        />
      ))}
    </Row>
  );
}
