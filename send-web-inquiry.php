<?php

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function inquiryResponse($status, $data)
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function inquiryError($status, $message)
{
    inquiryResponse($status, ['success' => false, 'message' => $message]);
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
    return $options[$value] ?? '';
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
        $labels[$value] = $options[$value];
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

    $website = ($_POST['project_type'] ?? '') === 'redesign' ? inquiryText('website_url', 2048) : '';
    if ($website !== '' && (!filter_var($website, FILTER_VALIDATE_URL) || !preg_match('~^https?://~i', $website))) {
        inquiryError(422, 'Adresa stávajícího webu musí začínat http:// nebo https://.');
    }

    $features = inquiryChoices('features', [
        'contact' => 'Přijímat poptávky přes formulář',
        'cms' => 'Umožnit mi upravovat obsah',
        'booking' => 'Přijímat rezervace',
        'other' => 'Něco jiného'
    ]);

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
        'Jaké další funkce má web mít?' => in_array('other', $_POST['features'] ?? [], true)
            ? inquiryText('other_features', 300) : '',
        'Jaké další služby připadají v úvahu?' => inquiryChoices('services', [
            'hosting' => 'Zajištění hostingu nebo domény',
            'seo' => 'Základní SEO',
            'search-console' => 'Nastavení Google Search Console',
            'analytics' => 'Nastavení Google Analytics',
            'content' => 'Příprava nebo úprava textů či grafiky',
            'research' => 'Rešerše a analýza konkurence',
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
    $confirmation->Subject = 'Potvrzení poptávky webu na míru';
    $confirmation->isHTML(true);
    $confirmation->addEmbeddedImage(__DIR__ . '/logo_wux_signature.png', 'winter-ux-logo', 'logo_wux_signature.png');
    $signature = file_get_contents(__DIR__ . '/web-inquiry-signature.html');
    if ($signature === false) {
        throw new RuntimeException('Web inquiry signature unavailable.');
    }

    $intro = 'Děkuji za poptávku webu na míru. Ozvu se do dvou pracovních dnů, abychom probrali rozsah projektu a další postup.';
    $reply = 'Pokud je potřeba něco doplnit, stačí odpovědět na tento e-mail.';
    $confirmation->Body = '<!doctype html><html lang="cs"><head><meta charset="utf-8"></head>'
        . '<body style="font-family:Arial,sans-serif;color:#212121">'
        . '<p>Dobrý den,</p><p>' . inquiryHtml($intro) . '</p>'
        . '<h2 style="font-size:20px">Přehled vyplněných odpovědí</h2>'
        . implode('', $htmlSummary)
        . '<p>' . inquiryHtml($reply) . '</p><p>S pozdravem</p>' . $signature . '</body></html>';
    $confirmation->AltBody = "Dobrý den,\n\n{$intro}\n\nPřehled vyplněných odpovědí\n\n{$summary}\n\n{$reply}"
        . "\n\nS pozdravem\nMartin Winter\nwinter-ux.eu";
    $confirmation->send();
    $confirmationSent = true;
} catch (Throwable $error) {
    error_log('Web inquiry confirmation: ' . $error->getMessage());
}

inquiryResponse(200, ['success' => true, 'confirmationSent' => $confirmationSent]);
