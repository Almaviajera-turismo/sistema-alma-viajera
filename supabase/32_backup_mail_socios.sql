-- El backup diario se manda a los 4 socios (función backup-mail) a las 08:00 de Argentina, para no llegar de madrugada.
select cron.alter_job((select jobid from cron.job where jobname = 'backup-mail'), schedule := '0 11 * * *');
