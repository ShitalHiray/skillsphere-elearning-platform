package com.skillsphere.backend.util;

import com.skillsphere.backend.model.User;
import com.skillsphere.backend.repository.UserRepository;
import com.skillsphere.backend.service.CustomUserDetailsService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
@RequiredArgsConstructor
public class JwtFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final CustomUserDetailsService userDetailsService;
    private final UserRepository userRepository;

    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {

        final String authHeader = request.getHeader("Authorization");

        String token = null;
        String username = null;

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            token = authHeader.substring(7);
            
            try {
                // Check if token is valid before extracting username
                if (jwtUtil.validateToken(token)) {
                    username = jwtUtil.extractUsername(token);
                } else {
                    // Token is invalid or expired, but don't throw exception
                    // Just continue without authentication
                    filterChain.doFilter(request, response);
                    return;
                }
            } catch (Exception e) {
                // Handle any JWT parsing errors gracefully
                // Log the error but don't throw exception
                System.out.println("JWT parsing error: " + e.getMessage());
                filterChain.doFilter(request, response);
                return;
            }
        }

        if (username != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            try {
                UserDetails userDetails = userDetailsService.loadUserByUsername(username);

                if (jwtUtil.validateToken(token)) {
                    // Check if user is banned - using repository directly to avoid circular dependency
                    User user = userRepository.findByEmail(username).orElse(null);
                    if (user != null && Boolean.TRUE.equals(user.getBanned())) {
                        System.out.println("=== BANNED USER BLOCKED ===");
                        System.out.println("Banned user attempted access: " + username);
                        System.out.println("Request URI: " + request.getRequestURI());
                        
                        // Send 403 Forbidden response
                        response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                        response.setContentType("application/json");
                        response.getWriter().write("{\"error\":\"User account has been banned\",\"code\":\"ACCOUNT_BANNED\"}");
                        return;
                    }

                    String role = jwtUtil.extractRole(token);
                    List<SimpleGrantedAuthority> authorities =
                            List.of(new SimpleGrantedAuthority("ROLE_" + role));

                    UsernamePasswordAuthenticationToken authToken =
                            new UsernamePasswordAuthenticationToken(userDetails, null, authorities);

                    authToken.setDetails(
                            new WebAuthenticationDetailsSource().buildDetails(request)
                    );

                    SecurityContextHolder.getContext().setAuthentication(authToken);
                }
            } catch (Exception e) {
                // Handle any errors during user loading or token validation
                System.out.println("Authentication error: " + e.getMessage());
                // Continue without authentication
            }
        }

        filterChain.doFilter(request, response);
    }
}
