package com.skillsphere.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.ComponentScan;

@SpringBootApplication
@ComponentScan(basePackages = "com.skillsphere.backend")
public class BackendApplication {

	public static void main(String[] args) {
		System.out.println("=== STARTING SKILLSPHERE BACKEND ===");
		SpringApplication.run(BackendApplication.class, args);
		System.out.println("=== SKILLSPHERE BACKEND STARTED ===");
	}

}
