<?php

// Separate processes compete for the same entry in the isolated cold-install fixture.
if (getenv('APP_ENV') !== 'testing' || getenv('DB_DATABASE') !== getcwd().'/cold.sqlite' || ! is_file('cold.sqlite')) {
    exit(2);
}
$db = new PDO('sqlite:'.getenv('DB_DATABASE'));
$db->exec('PRAGMA busy_timeout=5000');
if ($argv[1] === 'seed') {
    $db->exec("INSERT INTO br_accounts(company_id,name) VALUES (1,'Fixture')");
    $db->exec("INSERT INTO br_entries(account_id,batch,line,day,cents,fingerprint,details,state) VALUES (1,1,1,'2026-01-01',100,'test','test','open')");
} elseif ($argv[1] === 'claim') {
    $db->beginTransaction();
    $count = $db->exec("UPDATE br_entries SET state='booking' WHERE id=1 AND state='open'");
    if ($count) {
        usleep(150000);
    }
    $db->commit();
    echo $count;
}
