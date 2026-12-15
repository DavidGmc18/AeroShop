<?php

$host = "localhost";
$dbname = "voltemar.d";
$username = "voltemar.d";
$password = "password";

try {
    $conn = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8mb4",
        $username,
        $password
    );

    $conn->setAttribute(
        PDO::ATTR_ERRMODE,
        PDO::ERRMODE_EXCEPTION
    );

} catch (PDOException $e) {
    die("Connection failed: " . $e->getMessage());
}

?>