Feature: v1
  Scenario: I get 400 error when I don't pass URL querystring
    Given I make a "GET" request to "/v1"
      | failOnStatusCode | false |
    Then I see response status 400
      And I see response body "Invalid URL string."

  Scenario: I get 400 error when I pass an invalid URL
    Given I make a "GET" request to "/v1?url=not-a-url"
      | failOnStatusCode | false |
    Then I see response status 400
      And I see response body "Invalid URL string."

  Scenario: I get 403 error when I pass a blocked domain
    Given I make a "GET" request to "/v1?url=https://blocked.example.com/"
      | failOnStatusCode | false |
    Then I see response status 403
      And I see response body "Domain is blocked."

  Scenario: I get 403 error when I pass a subdomain of a blocked domain
    Given I make a "GET" request to "/v1?url=https://sub.blocked.example.com/"
      | failOnStatusCode | false |
    Then I see response status 403
      And I see response body "Domain is blocked."

  Scenario: I see CORSmirror page
    Given I visit "/v1?url=https://corsmirror.com/"
      | failOnStatusCode | false |
    Then I see text "CORSmirror is a RESTful API that provides a proxy to URLs with CORS enabled."
