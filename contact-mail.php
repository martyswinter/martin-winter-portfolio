<?php

use PHPMailer\PHPMailer\PHPMailer;

require_once __DIR__ . '/PHPMailer/src/Exception.php';
require_once __DIR__ . '/PHPMailer/src/PHPMailer.php';
require_once __DIR__ . '/PHPMailer/src/SMTP.php';

function verifyContactRecaptcha($secret, $token, $action)
{
    $context = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => "Content-Type: application/x-www-form-urlencoded\r\n",
            'content' => http_build_query(['secret' => $secret, 'response' => $token]),
            'timeout' => 10
        ]
    ]);

    $response = @file_get_contents('https://www.google.com/recaptcha/api/siteverify', false, $context);

    if ($response === false) {
        throw new RuntimeException('reCAPTCHA service unavailable.');
    }

    $verification = json_decode($response, true);

    return is_array($verification) &&
        ($verification['success'] ?? false) === true &&
        ($verification['action'] ?? '') === $action &&
        ($verification['score'] ?? 0) >= 0.5 &&
        in_array($verification['hostname'] ?? '', ['winter-ux.eu', 'www.winter-ux.eu'], true);
}

function createContactMailer($host, $port, $username, $password)
{
    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->Host = $host;
    $mail->SMTPAuth = true;
    $mail->Username = $username;
    $mail->Password = $password;
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_SMTPS;
    $mail->Port = $port;
    $mail->CharSet = 'UTF-8';
    $mail->Timeout = 20;
    $mail->setFrom($username, 'Martin Winter');
    $mail->isHTML(false);

    return $mail;
}
