<?php

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function inquiryResponse($status, $data)
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function inquiryLanguage()
{
    $language = $_POST['language'] ?? '';
    return in_array($language, ['en', 'de'], true) ? $language : 'cs';
}

function inquiryCopy($text)
{
    $language = inquiryLanguage();
    if ($language === 'cs') {
        return $text;
    }

    static $german = [
        'Poptávku je potřeba odeslat z formuláře.' => 'Bitte senden Sie Ihre Anfrage über das Formular.',
        'Chybí některé povinné údaje.' => 'Einige Pflichtangaben fehlen.',
        'E-mail pro odpověď nemá platný formát.' => 'Bitte geben Sie eine gültige E-Mail-Adresse für die Antwort ein.',
        'Adresa stávajícího webu musí začínat http:// nebo https://.' => 'Die Adresse der bestehenden Website muss mit http:// oder https:// beginnen.',
        'Některá odpověď má neplatnou hodnotu nebo je příliš dlouhá.' => 'Eine Antwort ist ungültig oder zu lang.',
        'Ověření proti spamu se nepodařilo. Zkuste odeslání znovu.' => 'Die Spamprüfung ist fehlgeschlagen. Bitte versuchen Sie es erneut.',
        'Poptávku se nepodařilo odeslat. Zkuste to prosím znovu.' => 'Die Anfrage konnte nicht gesendet werden. Bitte versuchen Sie es erneut.',
        'Jméno nebo název firmy' => 'Name oder Unternehmen',
        'Typ projektu' => 'Projektart',
        'Adresa stávajícího webu' => 'Adresse der bestehenden Website',
        'Co má web přinést a co na něm mají návštěvníci udělat?' => 'Was soll die Website für Sie erreichen und was sollen Besucher dort tun können?',
        'E-mail pro odpověď' => 'E-Mail-Adresse für die Antwort',
        'Jaký rozsah připadá v úvahu?' => 'Welchen Umfang stellen Sie sich vor?',
        'Co by měl web umět?' => 'Was soll die Website können?',
        'Jaké další funkce má web mít?' => 'Welche weiteren Funktionen soll die Website haben?',
        'Jaké další služby připadají v úvahu?' => 'Welche zusätzlichen Leistungen kommen infrage?',
        'V jakém stavu jsou texty a fotky?' => 'Wie weit sind Texte und Fotos?',
        'Termín' => 'Wunschtermin',
        'Orientační rozpočet' => 'Ungefähres Budget',
        'Nový web' => 'Neue Website',
        'Úpravu stávajícího webu' => 'Bestehende Website überarbeiten',
        'Zatím si nejsem jistý/á' => 'Ich bin noch unsicher',
        'Jedna stránka' => 'Eine Seite',
        'Více stránek' => 'Mehrere Seiten',
        'Zatím nevím' => 'Noch offen',
        'Přijímat poptávky přes formulář' => 'Anfragen per Formular entgegennehmen',
        'Umožnit mi upravovat obsah' => 'Inhalte selbst bearbeiten lassen',
        'Přijímat rezervace' => 'Reservierungen entgegennehmen',
        'Něco jiného' => 'Etwas anderes',
        'Zajištění hostingu nebo domény' => 'Hosting oder Domain einrichten',
        'Základní SEO' => 'Grundlegende SEO',
        'Nastavení Google Search Console' => 'Google Search Console einrichten',
        'Nastavení Google Analytics' => 'Google Analytics einrichten',
        'Příprava nebo úprava textů či grafiky' => 'Texte oder Grafiken erstellen oder bearbeiten',
        'Rešerše a analýza konkurence' => 'Recherche und Wettbewerbsanalyse',
        'Kontrola a úpravy přístupnosti (WCAG 2.2 AA)' => 'Barrierefreiheit prüfen und verbessern (WCAG 2.2 AA)',
        'Zapracování povinných informací' => 'Pflichtinformationen einarbeiten',
        'Propojení s dalšími službami nebo automatizace' => 'Weitere Dienste anbinden oder Abläufe automatisieren',
        'Průběžná správa a údržba webu' => 'Laufende Betreuung und Pflege',
        'Hotové' => 'Fertig',
        'Částečně připravené' => 'Teilweise fertig',
        'Potřebuji s nimi pomoct' => 'Ich brauche Unterstützung',
        'Potvrzení poptávky webu na míru' => 'Bestätigung Ihrer Website-Anfrage',
        'Děkuji za poptávku webu na míru. Ozvu se do dvou pracovních dnů, abychom probrali rozsah projektu a další postup.' => 'Vielen Dank für Ihre Anfrage. Ich melde mich innerhalb von zwei Werktagen, um den Projektumfang und die nächsten Schritte zu besprechen.',
        'Pokud je potřeba něco doplnit, stačí odpovědět na tento e-mail.' => 'Wenn Sie noch etwas ergänzen möchten, antworten Sie einfach auf diese E-Mail.',
        'Dobrý den,' => 'Guten Tag,',
        'Přehled vyplněných odpovědí' => 'Ihre Antworten im Überblick',
        'S pozdravem' => 'Viele Grüße',
    ];

    if ($language === 'de') {
        return $german[$text] ?? $text;
    }

    static $translations = [
        'Poptávku je potřeba odeslat z formuláře.' => 'Please send your enquiry using the form.',
        'Chybí některé povinné údaje.' => 'Some required information is missing.',
        'E-mail pro odpověď nemá platný formát.' => 'Enter a valid email address for replies.',
        'Adresa stávajícího webu musí začínat http:// nebo https://.' => 'The existing website address must start with http:// or https://.',
        'Některá odpověď má neplatnou hodnotu nebo je příliš dlouhá.' => 'One of the answers is invalid or too long.',
        'Ověření proti spamu se nepodařilo. Zkuste odeslání znovu.' => 'Spam verification failed. Please try again.',
        'Poptávku se nepodařilo odeslat. Zkuste to prosím znovu.' => 'Your enquiry couldn’t be sent. Please try again.',
        'Jméno nebo název firmy' => 'Name or company name',
        'Typ projektu' => 'Project type',
        'Adresa stávajícího webu' => 'Current website address',
        'Co má web přinést a co na něm mají návštěvníci udělat?' => 'What should the website achieve, and what should visitors be able to do?',
        'E-mail pro odpověď' => 'Email address for replies',
        'Jaký rozsah připadá v úvahu?' => 'How many pages do you have in mind?',
        'Co by měl web umět?' => 'What should the website do?',
        'Jaké další funkce má web mít?' => 'What other features do you need?',
        'Jaké další služby připadají v úvahu?' => 'Which additional services might you need?',
        'V jakém stavu jsou texty a fotky?' => 'How much of the copy and photography is ready?',
        'Termín' => 'Target date',
        'Orientační rozpočet' => 'Estimated budget',
        'Nový web' => 'A new website',
        'Úpravu stávajícího webu' => 'Changes to an existing website',
        'Zatím si nejsem jistý/á' => 'I’m not sure yet',
        'Jedna stránka' => 'One page',
        'Více stránek' => 'Multiple pages',
        'Zatím nevím' => 'I’m not sure yet',
        'Přijímat poptávky přes formulář' => 'Accept enquiries through a form',
        'Umožnit mi upravovat obsah' => 'Let me edit the content',
        'Přijímat rezervace' => 'Accept booking requests',
        'Něco jiného' => 'Something else',
        'Zajištění hostingu nebo domény' => 'Hosting or domain setup',
        'Základní SEO' => 'Basic SEO',
        'Nastavení Google Search Console' => 'Google Search Console setup',
        'Nastavení Google Analytics' => 'Google Analytics setup',
        'Příprava nebo úprava textů či grafiky' => 'Writing or editing copy or preparing graphics',
        'Rešerše a analýza konkurence' => 'Research and competitor analysis',
        'Kontrola a úpravy přístupnosti (WCAG 2.2 AA)' => 'Accessibility review and improvements (WCAG 2.2 AA)',
        'Zapracování povinných informací' => 'Adding required website information',
        'Propojení s dalšími službami nebo automatizace' => 'Integrations or automation',
        'Průběžná správa a údržba webu' => 'Ongoing website management and maintenance',
        'Hotové' => 'Everything is ready',
        'Částečně připravené' => 'Some of it is ready',
        'Potřebuji s nimi pomoct' => 'I need help with it',
        'Potvrzení poptávky webu na míru' => 'Confirmation of your website enquiry',
        'Děkuji za poptávku webu na míru. Ozvu se do dvou pracovních dnů, abychom probrali rozsah projektu a další postup.' => 'Thank you for your enquiry about a custom website. I’ll get back to you within two working days to discuss the scope and next steps.',
        'Pokud je potřeba něco doplnit, stačí odpovědět na tento e-mail.' => 'If you’d like to add anything, just reply to this email.',
        'Dobrý den,' => 'Hello,',
        'Přehled vyplněných odpovědí' => 'A copy of your answers',
        'S pozdravem' => 'Kind regards',
    ];

    return $translations[$text] ?? $text;
}

function inquiryError($status, $message)
{
    inquiryResponse($status, ['success' => false, 'message' => inquiryCopy($message)]);
}

function inquiryText($key, $maxLength, $multiline = false)
{
    $value = $_POST[$key] ?? '';
    if (!is_string($value)) {
        throw new InvalidArgumentException();
    }

    $value = trim($value);
    $allowed = $multiline ? '[^\x00-\x08\x0B\x0C\x0E-\x1F\x7F]' : '[^\x00-\x1F\x7F]';
    if (!preg_match('/\A' . $allowed . '{0,' . $maxLength . '}\z/u', $value)) {
        throw new InvalidArgumentException();
    }
    return $value;
}

function inquiryChoice($key, $options)
{
    $value = inquiryText($key, 40);
    if ($value !== '' && !array_key_exists($value, $options)) {
        throw new InvalidArgumentException();
    }
    return inquiryCopy($options[$value] ?? '');
}

function inquiryChoices($key, $options)
{
    $values = $_POST[$key] ?? [];
    if (!is_array($values) || count($values) > count($options)) {
        throw new InvalidArgumentException();
    }

    $labels = [];
    foreach ($values as $value) {
        if (!is_string($value) || !array_key_exists($value, $options)) {
            throw new InvalidArgumentException();
        }
        $labels[$value] = inquiryCopy($options[$value]);
    }
    return implode(', ', $labels);
}

function inquiryHtml($value)
{
    return nl2br(htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8'), false);
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    inquiryError(405, 'Poptávku je potřeba odeslat z formuláře.');
}

try {
    $name = inquiryText('name', 100);
    $email = inquiryText('email', 254);
    $goal = inquiryText('goal', 3000, true);
    $projectType = inquiryChoice('project_type', [
        'new' => 'Nový web',
        'redesign' => 'Úpravu stávajícího webu',
        'undecided' => 'Zatím si nejsem jistý/á'
    ]);

    if ($name === '' || $goal === '' || $projectType === '' || $email === '') {
        inquiryError(422, 'Chybí některé povinné údaje.');
    }

    if (strlen($email) > 254 || !filter_var($email, FILTER_VALIDATE_EMAIL) ||
        !preg_match('/^[^\s@]+@[^\s@]+\.[^\s@]+$/', $email)) {
        inquiryError(422, 'E-mail pro odpověď nemá platný formát.');
    }

    $redesign = ($_POST['project_type'] ?? '') === 'redesign';
    $website = $redesign ? inquiryText('website_url', 2048) : '';
    if ($redesign && $website === '') {
        inquiryError(422, 'Chybí některé povinné údaje.');
    }

    $features = inquiryChoices('features', [
        'contact' => 'Přijímat poptávky přes formulář',
        'cms' => 'Umožnit mi upravovat obsah',
        'booking' => 'Přijímat rezervace',
        'other' => 'Něco jiného'
    ]);

    $hasOther = in_array('other', $_POST['features'] ?? [], true);
    $otherDetails = $hasOther ? inquiryText('other_features', 300) : '';
    if ($hasOther && $otherDetails === '') {
        inquiryError(422, 'Chybí některé povinné údaje.');
    }

    $answers = [
        'Jméno nebo název firmy' => $name,
        'Typ projektu' => $projectType,
        'Adresa stávajícího webu' => $website,
        'Co má web přinést a co na něm mají návštěvníci udělat?' => $goal,
        'E-mail pro odpověď' => $email,
        'Jaký rozsah připadá v úvahu?' => inquiryChoice('scope', [
            'one-page' => 'Jedna stránka', 'multiple-pages' => 'Více stránek', 'undecided' => 'Zatím nevím'
        ]),
        'Co by měl web umět?' => $features,
        'Jaké další funkce má web mít?' => $otherDetails,
        'Jaké další služby připadají v úvahu?' => inquiryChoices('services', [
            'hosting' => 'Zajištění hostingu nebo domény',
            'seo' => 'Základní SEO',
            'search-console' => 'Nastavení Google Search Console',
            'analytics' => 'Nastavení Google Analytics',
            'content' => 'Příprava nebo úprava textů či grafiky',
            'research' => 'Rešerše a analýza konkurence',
            'accessibility-audit' => 'Kontrola a úpravy přístupnosti (WCAG 2.2 AA)',
        'legal-content' => 'Zapracování povinných informací',
            'automation' => 'Propojení s dalšími službami nebo automatizace',
            'maintenance' => 'Průběžná správa a údržba webu'
        ]),
        'V jakém stavu jsou texty a fotky?' => inquiryChoice('materials', [
            'ready' => 'Hotové', 'partial' => 'Částečně připravené', 'help' => 'Potřebuji s nimi pomoct'
        ]),
        'Termín' => inquiryText('deadline', 120),
        'Orientační rozpočet' => inquiryText('budget', 120)
    ];
    $token = inquiryText('recaptcha_token', 10000);
} catch (InvalidArgumentException $error) {
    inquiryError(422, 'Některá odpověď má neplatnou hodnotu nebo je příliš dlouhá.');
}

if ($token === '') {
    inquiryError(422, 'Ověření proti spamu se nepodařilo. Zkuste odeslání znovu.');
}

$textSummary = [];
$htmlSummary = [];
foreach ($answers as $label => $answer) {
    if ($answer === '') {
        continue;
    }

    $isBudget = $label === 'Orientační rozpočet';
    $label = inquiryCopy($label);
    if ($isBudget) {
        $label .= inquiryLanguage() === 'cs' ? ' (CZK)' : ' (EUR)';
    }
    $textSummary[] = "{$label}\n{$answer}";
    $htmlSummary[] = '<p><strong>' . inquiryHtml($label) . '</strong><br>' . inquiryHtml($answer) . '</p>';
}
$summary = implode("\n\n", $textSummary);

try {
    require __DIR__ . '/config.php';
    require __DIR__ . '/contact-mail.php';

    if (!verifyContactRecaptcha($recaptchaSecret, $token, 'web_inquiry')) {
        inquiryError(403, 'Ověření proti spamu se nepodařilo. Zkuste odeslání znovu.');
    }

    $mail = createContactMailer($smtpHost, $smtpPort, $smtpUsername, $smtpPassword);
    $mail->addAddress($recipientEmail);
    $mail->addReplyTo($email, $name);
    $mail->Subject = 'Nová poptávka webu na míru';
    $mail->Body = $summary;
    $mail->send();
} catch (Throwable $error) {
    error_log('Web inquiry: ' . $error->getMessage());
    inquiryError(500, 'Poptávku se nepodařilo odeslat. Zkuste to prosím znovu.');
}

$confirmationSent = false;
try {
    $confirmation = createContactMailer($smtpHost, $smtpPort, $smtpUsername, $smtpPassword);
    $confirmation->addAddress($email, $name);
    $confirmation->addReplyTo($recipientEmail, 'Martin Winter');
    $confirmation->Subject = inquiryCopy('Potvrzení poptávky webu na míru');
    $confirmation->isHTML(true);
    $confirmation->addEmbeddedImage(__DIR__ . '/logo_wux_signature.png', 'winter-ux-logo', 'logo_wux_signature.png');
    $signature = file_get_contents(__DIR__ . '/web-inquiry-signature.html');
    if ($signature === false) {
        throw new RuntimeException('Web inquiry signature unavailable.');
    }

    $intro = inquiryCopy('Děkuji za poptávku webu na míru. Ozvu se do dvou pracovních dnů, abychom probrali rozsah projektu a další postup.');
    $reply = inquiryCopy('Pokud je potřeba něco doplnit, stačí odpovědět na tento e-mail.');
    $greeting = inquiryCopy('Dobrý den,');
    $heading = inquiryCopy('Přehled vyplněných odpovědí');
    $regards = inquiryCopy('S pozdravem');
    $language = inquiryLanguage();
    $confirmation->Body = '<!doctype html><html lang="' . $language . '"><head><meta charset="utf-8"></head>'
        . '<body style="font-family:Arial,sans-serif;color:#212121">'
        . '<p>' . inquiryHtml($greeting) . '</p><p>' . inquiryHtml($intro) . '</p>'
        . '<h2 style="font-size:20px">' . inquiryHtml($heading) . '</h2>'
        . implode('', $htmlSummary)
        . '<p>' . inquiryHtml($reply) . '</p><p>' . inquiryHtml($regards) . '</p>' . $signature . '</body></html>';
    $confirmation->AltBody = "{$greeting}\n\n{$intro}\n\n{$heading}\n\n{$summary}\n\n{$reply}"
        . "\n\n{$regards}\nMartin Winter\nwinter-ux.eu";
    $confirmation->send();
    $confirmationSent = true;
} catch (Throwable $error) {
    error_log('Web inquiry confirmation: ' . $error->getMessage());
}

inquiryResponse(200, ['success' => true, 'confirmationSent' => $confirmationSent]);
