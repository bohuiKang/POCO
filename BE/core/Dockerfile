# 1단계: 빌드 스테이지
FROM eclipse-temurin:17.0.18_8-jdk-ubi9-minimal AS build
WORKDIR /app

# 그래들 래퍼 및 설정 복사
COPY gradlew .
COPY gradle gradle
COPY build.gradle settings.gradle ./

# gradlew 실행 권한 부여 (git이 +x를 보존하지 못하는 경우 대비)
RUN chmod +x gradlew

# 의존성 미리 다운로드
RUN ./gradlew dependencies --no-daemon

# 소스 코드 복사 및 빌드
COPY src src
RUN ./gradlew clean build -x test --no-daemon

# 2단계: 실행 스테이지
FROM eclipse-temurin:17.0.18_8-jre-ubi9-minimal
WORKDIR /app

# 빌드 결과물 복사
COPY --from=build /app/build/libs/*.jar app.jar

# 포트 노출 (내부 8080 통일)
EXPOSE 8080

# 환경 변수로 서버 포트 강제 지정
ENV SERVER_PORT=8080

# 실행
ENTRYPOINT ["java", "-jar", "app.jar"]
