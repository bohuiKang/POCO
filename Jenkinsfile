pipeline {
    agent any

    environment {
        EC2_USER = 'ubuntu'
        EC2_HOST = 'j14b103.p.ssafy.io'                       // EC2 퍼블릭 IP
        PROJECT_DIR = '/home/ubuntu/S14P21B103'           // EC2 내 프로젝트 경로
    }

    stages {

        // ─── 1. GitLab에서 코드 가져오기 ───
        stage('Checkout') {
            steps {
                git branch: 'dev',
                    credentialsId: 'gitlab_token_username_with_password',
                    url: 'https://lab.ssafy.com/s14-fintech-finance-sub1/S14P21B103.git'
            }
        }

        // ─── 2. EC2에 최신 코드 동기화 ───
        stage('Sync to EC2') {
            steps {
                sshagent(credentials: ['b103_pemkey']) {
                    sh """
                        ssh -o StrictHostKeyChecking=no ${EC2_USER}@${EC2_HOST} '
                            cd ${PROJECT_DIR} &&
                            git fetch origin &&
                            git reset --hard origin/dev
                        '
                    """
                }
            }
        }

        // ─── 3. Docker 이미지 빌드 (de-invest 포함) ───
        stage('Docker Build') {
            steps {
                sshagent(credentials: ['b103_pemkey']) {
                    sh """
                        ssh -o StrictHostKeyChecking=no ${EC2_USER}@${EC2_HOST} '
                            cd ${PROJECT_DIR} &&
                            docker compose build --no-cache de-invest
                        '
                    """
                }
            }
        }

        // ─── 4. 기존 컨테이너 종료 후 재시작 ───
        stage('Deploy') {
            steps {
                sshagent(credentials: ['b103_pemkey']) {
                    sh """
                        ssh -o StrictHostKeyChecking=no ${EC2_USER}@${EC2_HOST} '
                            cd ${PROJECT_DIR} &&
                            docker compose down &&
                            docker compose up -d 
                        '
                    """
                }
            }
        }

        // ─── 5. 컨테이너 상태 확인 ───
        stage('Health Check') {
            steps {
                sshagent(credentials: ['b103_pemkey']) {
                    sh """
                        ssh -o StrictHostKeyChecking=no ${EC2_USER}@${EC2_HOST} '
                            cd ${PROJECT_DIR} &&
                            docker compose ps
                        '
                    """
                }
            }
        }
    }

    post {
        success {
            echo '✅ 배포 성공!'
        }
        failure {
            echo '❌ 배포 실패 - 콘솔 로그 확인 필요'
        }
    }
}