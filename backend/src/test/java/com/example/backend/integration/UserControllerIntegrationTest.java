package com.example.backend.integration;


import com.example.backend.config.CookieProperties;
import com.example.backend.dto.UserDTO;
import com.example.backend.model.SecurityRole;
import com.example.backend.model.User;
import com.example.backend.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.util.List;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc(addFilters = false)
@EnableConfigurationProperties(CookieProperties.class)
class UserControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    PasswordEncoder passwordEncoder;

    @Autowired
    CookieProperties cookieProperties;

    private User user;

    @BeforeEach
    void setUp() {
        userRepository.deleteAll();
        user = User
                .builder()
                .name("Jamal")
                .login("Jamal445")
                .password(passwordEncoder.encode("StrongPassword"))
                .email("jamal@email.com")
                .securityRole(SecurityRole.USER)
                .build();
        userRepository.save(user);

        var auth = new UsernamePasswordAuthenticationToken(
                user.getUsername(),
                null,
                List.of(new SimpleGrantedAuthority("ROLE_USER"))
        );
        SecurityContextHolder.getContext().setAuthentication(auth);
    }

    @Test
    void getUser_IdExists_ReturnsUser() throws Exception {
        // precondition

        // action
        ResultActions response = mockMvc.perform(get("/api/user/{id}", user.getId()));

        // verify
        response.andExpect(status().isOk())
                .andExpect(content().json(objectMapper.writeValueAsString(user)));

    }

    @Test
    void getUser_IdDoesNotExists_ThrowsNotFound() throws Exception {
        // precondition
        Long id = 100L;

        // action
        ResultActions response = mockMvc.perform(get("/api/user/{id}", id));

        // verify
        response.andExpect(status().isNotFound())
                .andExpect(jsonPath("$.details").exists());

    }

    @Test
    void getUsers_ReturnsUsers() throws Exception {
        // precondition
        User user2 = User.builder()
                .email("jamal2@email.com")
                .name("Jamal2")
                .password(passwordEncoder.encode("StrongPassword2"))
                .login("jama877654")
                .securityRole(SecurityRole.USER)
                .build();
        user2 = userRepository.save(user2);
        List<User> users = List.of(user, user2);

        // action
        ResultActions response = mockMvc.perform(get("/api/user"));

        // verify
        response.andExpect(status().isOk())
                .andExpect(content().json(objectMapper.writeValueAsString(users)));
    }

    @Test
    void updateUser_ValidInput_ReturnsToken() throws Exception {
        // precondition
        UserDTO uDto = UserDTO
                .builder()
                .name("newName")
                .login("newLogin")
                .email("newEmail@email.com")
                .password("newPassword")
                .build();

        // action
        ResultActions response = mockMvc.perform(put("/api/user/{id}", user.getId())
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(uDto)));

        // verify
        response.andExpect(status().isOk())
                .andExpect(cookie().exists(cookieProperties.name()));
    }

    @Test
    void updateUser_IdDoesNotExists_ReturnsNotFound() throws Exception {
        // precondition
        UserDTO uDto = UserDTO
                .builder()
                .name("newName")
                .login("newLogin")
                .email("newEmail@email.com")
                .password("newPassword")
                .build();
        Long invalidId = 100L;

        // action
        ResultActions response = mockMvc.perform(put("/api/user/{id}", invalidId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(uDto)));

        // verify
        response.andExpect(status().isNotFound())
                .andExpect(jsonPath("$.details").isNotEmpty());
    }

    @Test
    void updateUser_NameExists_ReturnsConflict() throws Exception {
        // precondition
        UserDTO uDto = UserDTO
                .builder()
                .name(user.getName())
                .login("newLogin")
                .email("newEmail@email.com")
                .password("newPassword")
                .build();
        Long id = user.getId();

        // action
        ResultActions response = mockMvc.perform(put("/api/user/{id}", id)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(uDto)));

        // verify
        response.andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").isNotEmpty());
    }

    @Test
    void updateUser_LoginExists_ReturnsConflict() throws Exception {
        // precondition
        UserDTO uDto = UserDTO
                .builder()
                .name("newName")
                .login(user.getLogin())
                .email("newEmail@email.com")
                .password("newPassword")
                .build();
        Long id = user.getId();

        // action
        ResultActions response = mockMvc.perform(put("/api/user/{id}", id)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(uDto)));

        // verify
        response.andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").isNotEmpty());
    }

    @Test
    void updateUser_EmailExists_ReturnsConflict() throws Exception {
        // precondition
        UserDTO uDto = UserDTO
                .builder()
                .name("newName")
                .login("newLogin")
                .email(user.getEmail())
                .password("newPassword")
                .build();
        Long id = user.getId();

        // action
        ResultActions response = mockMvc.perform(put("/api/user/{id}", id)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(uDto)));

        // verify
        response.andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").isNotEmpty());
    }

    @Test
    void deleteUser_IdExists_ReturnsNoContent() throws Exception {
        // precondition

        // action
        ResultActions response = mockMvc.perform(delete("/api/user/{id}", user.getId()));

        // verify
        response.andExpect(status().isNoContent());
    }

    @Test
    void deleteUser_IdDoesNotExists_ReturnsNotFound() throws Exception {
        // precondition
        Long id = 100L;
        // action
        ResultActions response = mockMvc.perform(delete("/api/user/{id}", id));

        // verify
        response.andExpect(status().isNotFound())
                .andExpect(jsonPath("$.details").isNotEmpty());
    }
}