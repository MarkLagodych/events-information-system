plugins {
	java
	id("org.springframework.boot") version "4.1.1"
	id("io.spring.dependency-management") version "1.1.7"
    id("com.diffplug.spotless") version "8.10.1"
}

group = "cz.vut.iis26"
version = "0.0.1"

java {
	toolchain {
		languageVersion = JavaLanguageVersion.of(25)
	}
}

spotless {
    java {
        googleJavaFormat().aosp() // Google/Android style
    }
}

repositories {
	mavenCentral()
}

dependencies {
	implementation("org.springframework.boot:spring-boot-starter-webmvc")
    implementation("org.springframework.security:spring-security-config")
    implementation("org.springframework.security:spring-security-oauth2-resource-server")
    implementation("org.springframework.security:spring-security-oauth2-jose")
    implementation("org.springframework.boot:spring-boot-starter-data-jpa")
    implementation("org.springframework.boot:spring-boot-starter-validation")
    // TODO: later may be deleted
    implementation("org.springframework.boot:spring-boot-devtools")
    implementation("org.springframework.boot:spring-boot-starter-actuator")

    compileOnly("org.projectlombok:lombok")
    runtimeOnly("org.postgresql:postgresql")

    annotationProcessor("org.projectlombok:lombok")

    testImplementation("org.springframework.boot:spring-boot-starter-test")
	testImplementation("org.springframework.boot:spring-boot-starter-webmvc-test")
    testImplementation("org.springframework.security:spring-security-test")

	testRuntimeOnly ("org.junit.platform:junit-platform-launcher")

    testAnnotationProcessor ("org.projectlombok:lombok")
}

tasks.withType<Test> {
	useJUnitPlatform()
}


val installFrontend by tasks.registering(Exec::class) {
    group = "build"
    description = "Installs frontend dependencies using Deno in src/frontend"

    workingDir = file("src/frontend")

    if (org.gradle.internal.os.OperatingSystem.current().isWindows) {
        commandLine("cmd", "/c", "deno", "install")
    } else {
        commandLine("deno", "install")
    }
}

val buildFrontend by tasks.registering(Exec::class) {
    dependsOn(installFrontend)
    group = "build"
    description = "Builds the frontend using Deno in src/frontend"

    workingDir = file("src/frontend")
    inputs.dir("src/frontend/src")
    inputs.files("src/frontend/deno.json", "src/frontend/vite.config.ts")
    outputs.dir(layout.buildDirectory.dir("resources/main/public"))

    if (org.gradle.internal.os.OperatingSystem.current().isWindows) {
        commandLine("cmd", "/c", "deno", "run", "build")
    } else {
        commandLine("deno", "run", "build")
    }
}

tasks.named("processResources") {
    mustRunAfter(buildFrontend)
}

tasks.bootJar {
    dependsOn(buildFrontend)
}
