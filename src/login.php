<?php require("header.php"); ?>

<div id="logindiv" class="box">
    <h1>Login</h1>
    <form action="login.php" method="post">
        <p>Email:</p>
        <input name="email" type="text">

        <p>Password:</p>
        <input name="password" type="password">
        
        <p>
            <input name="login" type="submit" value="Login" class="btn">
        </p>
    </form>
</div>

<canvas id="canvas"></canvas>
<script type="module" src="main.js"></script>

<?php require("footer.php"); ?>

<?php require("db.php"); 

if (isset($_POST['login'])) {
    $email = trim($_POST['email']);
    $password = $_POST['password'];

    try {
        $sql = "SELECT * FROM user WHERE email = :email";
        $stmt = $conn->prepare($sql);
        $stmt->execute([
            ':email' => $email
        ]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($user && password_verify($password, $user['hash'])) {
            // TODO nieco by sa malo stat po uspesnom prihlaseni
        } else {
            echo "Invalid email or password."; // TODO lepsie debug msg
        }
        // TODO nieco by sa malo stat po uspesnej registraci
    } catch (PDOException $e) {
        echo "Login failed: " . $e->getMessage(); // TODO lepsie debug msg
    }
}

?>
