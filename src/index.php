<?php require("header.php"); ?>
<?php require("db.php"); ?>

<div>
    <h1>Homepage</h1>
    <p>This is my homepage</p>
</div>

<?php

$sql = "SELECT * FROM user";

$stmt = $conn->prepare($sql);
$stmt->execute();

$users = $stmt->fetchAll(PDO::FETCH_ASSOC);

foreach ($users as $user) {
    echo $user['first'] . "<br>";
}

?>

<?php require("footer.php"); ?>