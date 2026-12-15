<?php require("header.php"); ?>

<div id="logindiv">
    <h1>Register</h1>
    <form action="register.php" method="post">
        <p>First Name:</p>
        <input name="first" type="text" class="myform">

        <p>Last Name:</p>
        <input name="last" type="text" class="myform">

        <p>Email:</p>
        <input name="email" type="text" class="myform">

        <p>Password:</p>
        <input name="password" type="password" class="myform">
        
        <p>
            <input name="register" type="submit" value="Register" class="myform">
        </p>
    </form>
</div>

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
    }
}

?>

<?php require("footer.php"); ?>