"use client";

import React, { useState } from "react";
import { LogOut, Trash2, User } from "lucide-react";
import { useHasHydrated, useVybeStore } from "@/store/useStore";
import { useStylistStore } from "@/store/useStylistStore";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export function AccountMenu() {
  const hydrated = useHasHydrated();
  const account = useStylistStore((s) => s.account);
  const wardrobe = useStylistStore((s) => s.wardrobe);
  const savedOutfits = useStylistStore((s) => s.savedOutfits);
  const loginMock = useStylistStore((s) => s.loginMock);
  const logoutMock = useStylistStore((s) => s.logoutMock);
  const deleteMockAccount = useStylistStore((s) => s.deleteMockAccount);

  const bag = useVybeStore((s) => s.bag);
  const clearBagAndSession = useVybeStore((s) => s.clearBagAndSession);
  const showToast = useVybeStore((s) => s.showToast);

  const [open, setOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const activeAccount = hydrated ? account : null;
  const initial = activeAccount?.name?.trim().charAt(0).toUpperCase() ?? "";

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Enter your name (at least 2 characters).");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    loginMock(name, email);
    setName("");
    setEmail("");
    setOpen(false);
    showToast(`Signed in as ${name.trim()}`);
  };

  const handleLogout = () => {
    logoutMock();
    setConfirmDelete(false);
    setOpen(false);
    showToast("Signed out. Your local wardrobe is still saved.");
  };

  const handleDeleteAccount = () => {
    deleteMockAccount();
    clearBagAndSession();
    setConfirmDelete(false);
    setOpen(false);
    showToast("Account deleted and local data cleared.");
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setConfirmDelete(false);
          setError("");
          setOpen(true);
        }}
        aria-label={
          activeAccount
            ? `Account: ${activeAccount.name}`
            : "Log in (mock account)"
        }
        title={activeAccount ? activeAccount.name : "Account"}
        className="flex h-9 items-center justify-center rounded-full border border-taupe/70 px-2.5 text-[0.76rem] text-ink transition-colors hover:border-ink hover:bg-sand/60 cursor-pointer gap-1.5"
      >
        {activeAccount ? (
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink font-mono text-[0.66rem] text-cream">
            {initial}
          </span>
        ) : (
          <User className="h-[17px] w-[17px]" strokeWidth={1.6} />
        )}
        <span className="hidden sm:inline font-mono text-[0.68rem] uppercase tracking-[0.04em]">
          {activeAccount ? activeAccount.name.split(" ")[0] : "Log in"}
        </span>
      </button>

      <Dialog
        open={open}
        onClose={() => {
          setOpen(false);
          setConfirmDelete(false);
        }}
        title={activeAccount ? "Your VYBE account" : "Mock sign in"}
        description={
          activeAccount
            ? "Stored locally in your browser. Zero backend required."
            : "Demo login only. No password or server needed."
        }
      >
        {!activeAccount ? (
          <form onSubmit={handleLogin} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="mock-acc-name"
                className="block font-mono text-[0.68rem] uppercase tracking-[0.1em] text-slate mb-1"
              >
                Full name
              </label>
              <input
                id="mock-acc-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError("");
                }}
                placeholder="Namya Puthran"
                className="w-full border border-taupe bg-transparent px-3 py-2 text-[0.92rem] text-ink focus:border-ink focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="mock-acc-email"
                className="block font-mono text-[0.68rem] uppercase tracking-[0.1em] text-slate mb-1"
              >
                Email
              </label>
              <input
                id="mock-acc-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError("");
                }}
                placeholder="you@example.com"
                className="w-full border border-taupe bg-transparent px-3 py-2 text-[0.92rem] text-ink focus:border-ink focus:outline-none"
              />
            </div>

            {error ? (
              <p role="alert" className="text-[0.78rem] text-error">
                {error}
              </p>
            ) : null}

            <Button type="submit" className="w-full">
              continue
            </Button>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="border border-taupe bg-sand/40 p-4">
              <div className="text-[1.02rem] font-semibold text-ink">
                {activeAccount.name}
              </div>
              <div className="text-[0.82rem] text-slate">
                {activeAccount.email}
              </div>
              <div className="mt-3 flex flex-wrap gap-3 font-mono text-[0.68rem] text-ink/80">
                <span>{wardrobe.length} wardrobe</span>
                <span>· {savedOutfits.length} saved looks</span>
                <span>· {bag.reduce((s, i) => s + i.quantity, 0)} in bag</span>
              </div>
            </div>

            {!confirmDelete ? (
              <div className="flex flex-col sm:flex-row gap-2.5">
                <Button
                  variant="outline"
                  onClick={handleLogout}
                  className="flex-1"
                >
                  <LogOut className="h-4 w-4" />
                  log out
                </Button>
                <Button
                  variant="subtle"
                  onClick={() => setConfirmDelete(true)}
                  className="flex-1 border-error/60 text-error hover:border-error hover:bg-error-bg"
                >
                  <Trash2 className="h-4 w-4" />
                  delete account
                </Button>
              </div>
            ) : (
              <div className="border border-error bg-error-bg p-4 text-[0.84rem] text-error-ink">
                <p className="font-semibold mb-1">Delete demo account?</p>
                <p className="text-[0.78rem] mb-3">
                  This removes your profile, uploaded wardrobe photos, saved
                  outfits, coupons, and bag from this browser.
                </p>
                <div className="flex gap-2.5">
                  <Button
                    type="button"
                    onClick={handleDeleteAccount}
                    className="flex-1 bg-error text-cream hover:bg-error-ink"
                  >
                    yes, delete all
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setConfirmDelete(false)}
                    className="flex-1"
                  >
                    cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Dialog>
    </>
  );
}
