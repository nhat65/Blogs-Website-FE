import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getEvn } from "@/helpers/getEnv";
import { showToast } from "@/helpers/showToast";

const AccountLockAppeal = () => {
  const [email, setEmail] = useState("");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateEmail(email)) {
      showToast("error", "Please enter a valid email address");
      return;
    }
    if (!reason) {
      showToast("error", "Please select a reason for your appeal");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(
        `${getEvn("VITE_API_BASE_URL")}/appeal/account-lock`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            reason,
            message: message || undefined,
          }),
        }
      );
      const result = await response.json();
      if (result.status) {
        showToast("success", "Appeal submitted successfully");
        setEmail("");
        setReason("");
        setMessage("");
      } else {
        showToast("error", result.message || "Failed to submit appeal");
      }
    } catch (error) {
      showToast("error", "An error occurred while submitting appeal");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-gray-100">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="border-b">
          <CardTitle className="text-2xl font-semibold text-center">
            Appeal Account Lock
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="mt-1"
                required
                aria-describedby="email-description"
              />
              <p id="email-description" className="sr-only">
                Enter the email address associated with your locked account.
              </p>
            </div>
            <div>
              <Label htmlFor="reason" className="text-sm font-medium text-gray-700">
                Reason for Appeal
              </Label>
              <Select
                id="reason"
                value={reason}
                onValueChange={setReason}
                required
                aria-describedby="reason-description"
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select a reason" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Account Locked by Mistake">
                    Account Locked by Mistake
                  </SelectItem>
                  <SelectItem value="Policy Violation">
                    Policy Violation
                  </SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
              <p id="reason-description" className="sr-only">
                Select the reason for appealing your account lock.
              </p>
            </div>
            <div>
              <Label htmlFor="message" className="text-sm font-medium text-gray-700">
                Message (Optional)
              </Label>
              <Textarea
                id="message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Provide additional details for your appeal"
                className="mt-1"
                rows={4}
                aria-describedby="message-description"
              />
              <p id="message-description" className="sr-only">
                Optional additional details to support your appeal.
              </p>
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={isSubmitting}
              aria-label="Submit appeal"
            >
              {isSubmitting ? "Submitting..." : "Submit Appeal"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AccountLockAppeal;