<?php require("header.php"); ?>

<div>
    <br></br>
    <h1>Aeroshop</h1>
    <p>This is my homepage</p>
</div>

<canvas id="canvas"></canvas>
<script type="module" src="main.js"></script>
<?php require("db.php"); ?>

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