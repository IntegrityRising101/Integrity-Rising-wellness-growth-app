import { useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import './MemberAccount.css';

function MemberAccount() {
  const [mode, setMode] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [avatarPath, setAvatarPath] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [isPublicProfile, setIsPublicProfile] = useState(false);
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [user, setUser] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileUserId, setProfileUserId] = useState(null);
  const [profileBusy, setProfileBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase) return undefined;
    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (active && !error) setUser(data.session?.user ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      setUser(session?.user ?? null);
      if (event === 'PASSWORD_RECOVERY') {
        setMode('update');
        setMessage('Choose a new password for your account.');
      } else {
        setMessage('');
      }
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase || !user) {
      setDisplayName('');
      setBio('');
      setAvatarPath('');
      setAvatarUrl('');
      setIsPublicProfile(false);
      setProfileUserId(null);
      setProfileLoading(false);
      return undefined;
    }

    let active = true;
    setProfileLoading(true);
    setProfileUserId(null);
    setDisplayName('');
    setBio('');
    setAvatarPath('');
    setAvatarUrl('');
    setIsPublicProfile(false);
    async function loadProfile() {
      const { data, error } = await supabase
        .from('profiles')
        .select('display_name, bio, avatar_path, is_public_profile')
        .eq('id', user.id)
        .maybeSingle();

      if (!active) return;
      if (error) {
        setMessage(`Your account is signed in, but we could not load your profile: ${error.message}`);
      } else if (data) {
        setDisplayName(data.display_name || '');
        setBio(data.bio || '');
        setAvatarPath(data.avatar_path || '');
        setIsPublicProfile(data.is_public_profile === true);
        if (data.avatar_path) {
          const { data: signedImage } = await supabase.storage
            .from('member-avatars')
            .createSignedUrl(data.avatar_path, 3600);
          if (active) setAvatarUrl(signedImage?.signedUrl || '');
        } else {
          setAvatarUrl('');
        }
      } else {
        setDisplayName(user.user_metadata?.display_name || '');
        setBio('');
        setAvatarPath('');
        setAvatarUrl('');
        setIsPublicProfile(false);
      }
      setProfileUserId(user.id);
      setProfileLoading(false);
    }

    loadProfile();
    return () => {
      active = false;
    };
  }, [user]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (!supabase || busy) return;
    setBusy(true);
    setMessage('');
    try {
      let result;
      if (mode === 'update') {
        result = await supabase.auth.updateUser({ password });
      } else if (mode === 'signup') {
        result = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { display_name: displayName.trim() || 'Movement Member' },
            emailRedirectTo: `${window.location.origin}${import.meta.env.BASE_URL}`,
          },
        });
      } else if (mode === 'reset') {
        const recoveryRedirect = `${window.location.origin}${import.meta.env.BASE_URL}`;
        result = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: recoveryRedirect,
        });
      } else {
        result = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      }
      if (result.error) throw result.error;

      if (mode === 'signup' && !result.data.session) {
        setMessage('Account request received. Check your email for the confirmation link, then return here to sign in.');
      } else if (mode === 'reset') {
        setMessage('If an account exists for that email, a password reset link will be sent. Check your inbox.');
      } else if (mode === 'update') {
        setPassword('');
        setMode('signin');
        setMessage('Your password has been updated successfully.');
      } else {
        setMessage(mode === 'signup' ? 'Your account was created.' : 'You are signed in.');
      }
      if (mode !== 'update') setPassword('');
    } catch (error) {
      setMessage(error.message || 'We could not complete that request. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveProfile(event) {
    event.preventDefault();
    if (!supabase || !user || profileBusy) return;
    const cleanName = displayName.trim();
    const cleanBio = bio.trim();
    if (!cleanName || cleanName.length > 60) {
      setMessage('Please enter a display name between 1 and 60 characters.');
      return;
    }
    if (cleanBio.length > 280) {
      setMessage('Your bio must be 280 characters or fewer.');
      return;
    }

    setProfileBusy(true);
    setMessage('');
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert(
          { id: user.id, display_name: cleanName, bio: cleanBio, avatar_path: avatarPath || null, is_public_profile: isPublicProfile, updated_at: new Date().toISOString() },
          { onConflict: 'id' },
        );
      if (error) throw error;
      setMessage('Your member profile has been saved.');
    } catch (error) {
      setMessage(error.message || 'We could not save your profile. Please try again.');
    } finally {
      setProfileBusy(false);
    }
  }

  async function handleAvatarUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !supabase || !user || avatarBusy) return;

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setMessage('Choose a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setMessage('Please choose an image that is 2 MB or smaller.');
      return;
    }

    setAvatarBusy(true);
    setMessage('');
    const extension = file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/png' ? 'png' : 'webp';
    const newPath = `${user.id}/${crypto.randomUUID()}.${extension}`;
    try {
      const { error: uploadError } = await supabase.storage
        .from('member-avatars')
        .upload(newPath, file, { contentType: file.type, upsert: false });
      if (uploadError) throw uploadError;

      const { data: signedImage, error: signedError } = await supabase.storage
        .from('member-avatars')
        .createSignedUrl(newPath, 3600);
      if (signedError) {
        await supabase.storage.from('member-avatars').remove([newPath]);
        throw signedError;
      }

      const { error: profileError } = await supabase
        .from('profiles')
        .upsert(
          { id: user.id, display_name: displayName.trim() || 'Movement Member', bio: bio.trim(), avatar_path: newPath, is_public_profile: isPublicProfile },
          { onConflict: 'id' },
        );
      if (profileError) {
        await supabase.storage.from('member-avatars').remove([newPath]);
        throw profileError;
      }

      const previousPath = avatarPath;
      setAvatarPath(newPath);
      setAvatarUrl(signedImage.signedUrl);
      if (previousPath) {
        await supabase.storage.from('member-avatars').remove([previousPath]);
      }
      setMessage('Your profile photo has been updated.');
    } catch (error) {
      setMessage(error.message || 'We could not upload your photo. Please try again.');
    } finally {
      setAvatarBusy(false);
    }
  }

  async function handleAvatarRemove() {
    if (!supabase || !user || !avatarPath || avatarBusy) return;

    const previousPath = avatarPath;
    setAvatarBusy(true);
    setMessage('');
    try {
      const { error: profileError } = await supabase
        .from('profiles')
        .upsert(
          {
            id: user.id,
            display_name: displayName.trim() || 'Movement Member',
            bio: bio.trim(),
            avatar_path: null,
            is_public_profile: isPublicProfile,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'id' },
        );
      if (profileError) throw profileError;

      setAvatarPath('');
      setAvatarUrl('');
      const { error: storageError } = await supabase.storage
        .from('member-avatars')
        .remove([previousPath]);

      setMessage(
        storageError
          ? 'Your profile photo was removed. Its stored file could not be cleaned up, but it is no longer linked to your profile.'
          : 'Your profile photo has been removed.',
      );
    } catch (error) {
      setMessage(error.message || 'We could not remove your photo. Please try again.');
    } finally {
      setAvatarBusy(false);
    }
  }

  async function handleSignOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    setMessage(error ? error.message : 'You have signed out.');
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    setMessage('');
    setPassword('');
  }

  const previewName = displayName.trim() || 'Movement Member';
  const previewInitials = previewName.split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase() || '').join('');
  const previewBio = bio.trim() || 'Growing, learning, and rising—one step at a time.';
  const previewMemberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    : '—';

  return (
    <section className="member-account" aria-labelledby="member-account-title">
      <span className="member-account-kicker">THE INTEGRITY MOVEMENT</span>
      <h2 id="member-account-title">Member Account</h2>
      {!isSupabaseConfigured ? (
        <div className="account-setup-notice">
          <h3>Account setup is being prepared</h3>
          <p>The secure sign-in screen is ready, but it is not connected to a database yet.
            No account can be created until the project URL and public client key are added
            to the hosting environment.</p>
          <p><strong>Next:</strong> Create or open the Integrity Rising Supabase project and add
            the two environment variables described in the repository's <code>.env.example</code> file.
            Never place a service-role key or database password in this app.</p>
        </div>
      ) : mode === 'update' ? (
        <form className="member-account-form" onSubmit={handleSubmit}>
          <h3>Set a new password</h3>
          <p>Choose a new password with at least 8 characters.</p>
          <label htmlFor="member-password">New password</label>
          <input
            id="member-password"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <button type="submit" disabled={busy}>
            {busy ? 'Updating…' : 'Update password'}
          </button>
        </form>
      ) : user ? (
        <div className="account-signed-in">
          <p>You are signed in as <strong>{user.email}</strong>.</p>
          <p className="account-member-since">Member since <strong>{user.created_at ? new Date(user.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'long' }) : '—'}</strong></p>
          <h3>My Member Profile</h3>
          <p className="member-profile-privacy">Your profile is private by default. Turn on sharing below to appear in Meet the Members. Your sign-in email and private goals are never shown there.</p>
          {profileLoading || profileUserId !== user.id ? (
            <p>Loading your profile…</p>
          ) : (
            <>
              <div className="member-avatar-editor">
                {avatarUrl ? (
                  <img className="member-avatar-preview" src={avatarUrl} alt="Your current member profile" />
                ) : (
                  <div className="member-avatar-placeholder" aria-label="No profile photo selected">IR</div>
                )}
                <div className="member-avatar-controls">
                  <label htmlFor="member-avatar-upload">Profile photo</label>
                  <input
                    id="member-avatar-upload"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleAvatarUpload}
                    disabled={avatarBusy}
                  />
                  <p className="account-password-hint">JPG, PNG, or WebP. Maximum 2 MB. Visible to signed-in members.</p>
                  {avatarPath && (
                    <button
                      type="button"
                      className="member-avatar-remove-button"
                      onClick={handleAvatarRemove}
                      disabled={avatarBusy}
                    >
                      {avatarBusy ? 'Updating…' : 'Remove photo'}
                    </button>
                  )}
                  {avatarBusy && <p role="status">Updating profile photo…</p>}
                </div>
              </div>
              <form className="member-account-form" onSubmit={handleSaveProfile}>
              <label htmlFor="member-display-name">Display name</label>
              <input
                id="member-display-name"
                type="text"
                maxLength={60}
                required
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
              />
              <label htmlFor="member-bio">Short bio</label>
              <textarea
                id="member-bio"
                aria-describedby="member-bio-help"
                rows={4}
                maxLength={280}
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                placeholder="Share a little about yourself (optional)."
              />
              <p className="account-password-hint" id="member-bio-help">{bio.length}/280 characters. Your bio is optional and visible to signed-in members.</p>
              <label className="member-profile-sharing-option">
                <input
                  type="checkbox"
                  checked={isPublicProfile}
                  onChange={(event) => setIsPublicProfile(event.target.checked)}
                />
                <span><strong>Share my profile in the community directory</strong><br />When off, only you can see your profile. When on, signed-in members can see your display name, bio, profile photo, and member-since date.</span>
              </label>
              <button type="submit" disabled={profileBusy}>
                {profileBusy ? 'Saving…' : 'Save profile'}
              </button>
              </form>
              <aside className="member-profile-preview" aria-labelledby="member-profile-preview-title">
                <div className="member-profile-preview-heading">
                  <h4 id="member-profile-preview-title">Member profile preview</h4>
                  <span>{isPublicProfile ? 'Shared with signed-in members' : 'Private — only you can see it'}</span>
                </div>
                <article className="member-profile-preview-card">
                  {avatarUrl ? (
                    <img className="member-profile-preview-avatar" src={avatarUrl} alt="" />
                  ) : (
                    <div className="member-profile-preview-avatar member-profile-preview-placeholder" aria-hidden="true">
                      {previewInitials}
                    </div>
                  )}
                  <div className="member-profile-preview-copy">
                    <h5>{previewName}</h5>
                    <p>{previewBio}</p>
                    <span>Member since {previewMemberSince}</span>
                  </div>
                </article>
                <p className="member-profile-preview-note">This preview updates as you edit. Select Save profile to save your sharing choice. Your sign-in email and private goals are never displayed.</p>
              </aside>
            </>
          )}
          <button type="button" onClick={handleSignOut}>Sign out</button>
        </div>
      ) : (
        <>
          <div className="account-mode-switch" role="group" aria-label="Account action">
            <button type="button" aria-pressed={mode === 'signin'} onClick={() => changeMode('signin')}>Sign in</button>
            <button type="button" aria-pressed={mode === 'signup'} onClick={() => changeMode('signup')}>Create account</button>
          </div>
          <form className="member-account-form" onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <>
                <label htmlFor="member-display-name">Display name</label>
                <input
                  id="member-display-name"
                  type="text"
                  autoComplete="nickname"
                  maxLength={60}
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  placeholder="How members will see you"
                />
              </>
            )}
            <label htmlFor="member-email">Email address</label>
            <input id="member-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
            {mode !== 'reset' && (
              <>
                <label htmlFor="member-password">Password</label>
                <input id="member-password" type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} />
                <p className="account-password-hint">Use at least 8 characters. Choose a unique password you do not use elsewhere.</p>
              </>
            )}
            <button type="submit" disabled={busy}>
              {busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : mode === 'reset' ? 'Send reset link' : 'Sign in'}
            </button>
          </form>
          {mode === 'signin' && (
            <button className="account-text-button" type="button" onClick={() => changeMode('reset')}>Forgot password?</button>
          )}
          {mode === 'reset' && (
            <button className="account-text-button" type="button" onClick={() => changeMode('signin')}>Back to sign in</button>
          )}
        </>
      )}
      {message && <p className="account-status" role="status">{message}</p>}
      <p className="account-privacy-note">Account sign-in is separate from emergency support. This app is not monitored.
        Do not use it to store safety-critical information. Use a safer device if someone may monitor yours.</p>
    </section>
  );
}

export default MemberAccount;
