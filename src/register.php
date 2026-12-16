<?php require("header.php"); ?>

<div id="logindiv" class="box">
    <h1>Register</h1>
    <form action="register.php" method="post">
        <p>First Name:</p>
        <input name="first" type="text">

        <p>Last Name:</p>
        <input name="last" type="text">

        <p>Email:</p>
        <input name="email" type="text">

        <p>Password:</p>
        <input name="password" type="password">
        
        <p>
            <input name="register" type="submit" value="Register" class="btn">
        </p>
    </form>
</div>

<canvas id="canvas"></canvas>
<script type="module" src="main.js"></script>

<?php require("db.php"); 

if (isset($_POST['register'])) {
    $first = trim($_POST['first']);
    $last = trim($_POST['last']);
    $email = trim($_POST['email']);
    $password = $_POST['password'];

    $hash = password_hash($password, PASSWORD_DEFAULT);

    try {
        $sql = "INSERT INTO user (first, last, email, hash) VALUES (:first, :last, :email, :hash)";
        $stmt = $conn->prepare($sql);
        $stmt->execute([
            ':first' => $first,
            ':last' => $last,
            ':email' => $email,
            ':hash' => $hash
        ]);
        // TODO nieco by sa malo stat po uspesnej registraci
    } catch (PDOException $e) {
        echo "Registration failed: " . $e->getMessage();
        // TODO lepsie debug msg
        // TODO nepovol existujuci email
    }
}

?>

<?php require("footer.php"); ?>