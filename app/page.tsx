'use client'

import { useEffect, useMemo, useState } from 'react'
import { ArrowLeft, ArrowUpRight, BookOpen, Check, ChevronRight, FilePenLine, Leaf, Menu, PenLine, Send, Trash2, Waves, X } from 'lucide-react'

type Story = { id: string; title: string; category: string; content: string; published: boolean; createdAt: string; updatedAt: string }
type Comment = { id: string; storyId: string; text: string; createdAt: string }

const STORY_KEY = 'bloggie-stories'
const COMMENT_KEY = 'bloggie-comments'
const categories = ['Personal', 'Ideas', 'Travel', 'Culture', 'Wellbeing']

export default function Page() {
  const [page, setPage] = useState<'home' | 'write' | 'read'>('home')
  const [stories, setStories] = useState<Story[]>([])
  const [comments, setComments] = useState<Comment[]>([])
  const [activeStory, setActiveStory] = useState<Story | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showMobileNav, setShowMobileNav] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    try {
      setStories(JSON.parse(localStorage.getItem(STORY_KEY) || '[]'))
      setComments(JSON.parse(localStorage.getItem(COMMENT_KEY) || '[]'))
    } catch { /* start clean if browser storage is unavailable */ }
  }, [])

  const published = useMemo(() => stories.filter((story) => story.published).sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)), [stories])

  const saveStories = (next: Story[]) => { setStories(next); localStorage.setItem(STORY_KEY, JSON.stringify(next)) }
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(''), 2400) }
  const openWrite = (story?: Story) => { setEditingId(story?.id || null); setPage('write'); setShowMobileNav(false) }
  const openStory = (story: Story) => { setActiveStory(story); setPage('read'); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const deleteStory = (id: string) => { saveStories(stories.filter((story) => story.id !== id)); if (activeStory?.id === id) setPage('home'); notify('Story deleted') }
  const addComment = (storyId: string, text: string) => {
    const next = [...comments, { id: crypto.randomUUID(), storyId, text, createdAt: new Date().toISOString() }]
    setComments(next); localStorage.setItem(COMMENT_KEY, JSON.stringify(next)); notify('Thought shared')
  }

  return (
    <div className="min-h-screen bg-[#fbfaf6] text-[#123d4a]">
      <header className="sticky top-0 z-30 border-b border-[#d8e9e4]/80 bg-[#fbfaf6]/90 backdrop-blur-md">
        <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between px-5 lg:px-8">
          <button onClick={() => { setPage('home'); setShowMobileNav(false) }} className="group flex items-center gap-2" aria-label="Go to Bloggie home">
            <span className="flex size-9 items-center justify-center rounded-full bg-[#0a6f78] text-[#fdf8ee]"><Waves size={19} /></span>
            <span className="font-serif text-[25px] font-semibold tracking-tight text-[#123d4a]">Bloggie<span className="text-[#e28b58]">.</span></span>
          </button>
          <nav className="hidden items-center gap-8 text-sm font-medium md:flex" aria-label="Main navigation">
            <button className={page === 'home' ? 'text-[#0a6f78]' : 'text-[#638087] hover:text-[#0a6f78]'} onClick={() => setPage('home')}>Home</button>
            <button className="text-[#638087] hover:text-[#0a6f78]" onClick={() => document.getElementById('stories')?.scrollIntoView({ behavior: 'smooth' })}>Explore</button>
            <button className="rounded-full bg-[#0a6f78] px-5 py-2.5 text-white shadow-sm transition hover:bg-[#075963]" onClick={() => openWrite()}><PenLine size={15} className="mr-2 inline" />Write</button>
          </nav>
          <button className="rounded-full p-2 md:hidden" onClick={() => setShowMobileNav(!showMobileNav)} aria-label="Toggle navigation">{showMobileNav ? <X /> : <Menu />}</button>
        </div>
        {showMobileNav && <nav className="flex flex-col gap-4 border-t border-[#d8e9e4] px-5 py-5 text-sm md:hidden"><button onClick={() => { setPage('home'); setShowMobileNav(false) }} className="text-left">Home</button><button onClick={() => { document.getElementById('stories')?.scrollIntoView(); setShowMobileNav(false) }} className="text-left">Explore</button><button onClick={() => openWrite()} className="text-left font-semibold text-[#0a6f78]">Write a story</button></nav>}
      </header>

      {page === 'home' && <Home stories={published} onStart={() => openWrite()} onRead={openStory} onDelete={deleteStory} onEdit={openWrite} />}
      {page === 'write' && <Editor story={stories.find((story) => story.id === editingId)} onBack={() => setPage('home')} onSave={(data, publish) => {
        const now = new Date().toISOString()
        const nextStory: Story = { ...data, id: editingId || crypto.randomUUID(), published: publish, createdAt: stories.find((s) => s.id === editingId)?.createdAt || now, updatedAt: now }
        saveStories(editingId ? stories.map((story) => story.id === editingId ? nextStory : story) : [nextStory, ...stories])
        notify(publish ? 'Story published' : 'Draft saved'); setPage('home')
      }} />}
      {page === 'read' && activeStory && <Reader story={activeStory} comments={comments.filter((comment) => comment.storyId === activeStory.id)} onBack={() => setPage('home')} onComment={addComment} />}
      {toast && <div role="status" className="fixed bottom-5 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#123d4a] px-5 py-3 text-sm text-white shadow-xl"><Check size={16} />{toast}</div>}
    </div>
  )
}

function Home({ stories, onStart, onRead, onDelete, onEdit }: { stories: Story[]; onStart: () => void; onRead: (story: Story) => void; onDelete: (id: string) => void; onEdit: (story: Story) => void }) {
  return <main>
    <section className="relative isolate overflow-hidden bg-[#dcefeb]">
      <div className="absolute -right-24 -top-28 -z-10 size-[430px] rounded-full bg-[#b8ded5]/70 blur-2xl" /><div className="absolute -bottom-40 left-1/3 -z-10 size-[400px] rounded-full bg-[#f4d9b7]/70 blur-3xl" />
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-20 pt-16 md:grid-cols-[1.15fr_.85fr] md:pb-28 md:pt-24 lg:px-8">
        <div><div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#a9d0c7] bg-[#eff8f4] px-3.5 py-2 text-xs font-semibold uppercase tracking-[.18em] text-[#0a6f78]"><Leaf size={14} />A home for curious minds</div><h1 className="max-w-xl font-serif text-6xl leading-[.96] tracking-[-.045em] text-[#123d4a] md:text-8xl">Your Words.<br /><span className="text-[#0a6f78]">Your World.</span></h1><p className="mt-7 max-w-md text-lg leading-8 text-[#52727a]">A simple space to write your thoughts and discover stories.</p><div className="mt-9 flex flex-wrap gap-3"><button onClick={onStart} className="rounded-full bg-[#e28b58] px-6 py-3.5 font-semibold text-white shadow-lg shadow-[#e28b58]/20 transition hover:-translate-y-0.5 hover:bg-[#d97845]">Start writing <ArrowUpRight size={17} className="ml-2 inline" /></button><button onClick={() => document.getElementById('stories')?.scrollIntoView({ behavior: 'smooth' })} className="rounded-full border border-[#9cc5bd] bg-[#f4fbf7]/70 px-6 py-3.5 font-semibold text-[#0a6f78] hover:bg-white">Explore stories</button></div></div>
        <div className="relative mx-auto h-64 w-full max-w-sm md:h-80"><div className="absolute right-3 top-5 h-56 w-56 rounded-[48%_52%_58%_42%] bg-[#f3c99f] opacity-70 blur-[1px] md:h-72 md:w-72" /><div className="absolute bottom-0 left-4 h-44 w-64 rounded-[45%_55%_42%_58%] bg-[#0a6f78] shadow-2xl shadow-[#0a6f78]/20 md:h-56 md:w-80" /><div className="absolute left-14 top-11 flex size-24 rotate-12 items-center justify-center rounded-[42%_58%_55%_45%] bg-[#eff8f4] text-[#0a6f78] shadow-lg md:size-32"><BookOpen size={39} strokeWidth={1.4} /></div><div className="absolute bottom-8 right-6 font-serif text-7xl italic text-white/90 md:text-8xl">“</div></div>
      </div>
    </section>
    <section id="stories" className="mx-auto max-w-6xl px-5 py-20 lg:px-8"><div className="mb-9 flex items-end justify-between"><div><p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-[#e28b58]">From the community</p><h2 className="font-serif text-4xl tracking-tight text-[#123d4a]">Latest stories</h2></div>{stories.length > 0 && <span className="text-sm text-[#779198]">{stories.length} {stories.length === 1 ? 'story' : 'stories'}</span>}</div>{stories.length === 0 ? <div className="rounded-3xl border border-dashed border-[#a9d0c7] bg-[#f4fbf7] px-6 py-20 text-center"><div className="mx-auto mb-5 flex size-14 items-center justify-center rounded-full bg-[#dcefeb] text-[#0a6f78]"><FilePenLine /></div><h3 className="font-serif text-2xl">No stories yet.</h3><p className="mt-2 text-[#779198]">Be the first to share yours!</p><button onClick={onStart} className="mt-7 rounded-full bg-[#0a6f78] px-5 py-2.5 text-sm font-semibold text-white">Write your first story</button></div> : <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{stories.map((story) => <article key={story.id} className="group flex min-h-64 flex-col rounded-3xl border border-[#dfebe6] bg-white p-6 shadow-[0_8px_30px_rgba(32,87,78,.05)] transition hover:-translate-y-1 hover:shadow-[0_15px_35px_rgba(32,87,78,.1)]"><div className="flex items-center justify-between"><span className="rounded-full bg-[#e8f3ef] px-3 py-1 text-xs font-semibold text-[#0a6f78]">{story.category}</span><span className="text-xs text-[#9aaeb0]">{new Date(story.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span></div><button onClick={() => onRead(story)} className="mt-7 text-left"><h3 className="font-serif text-2xl leading-tight text-[#123d4a] group-hover:text-[#0a6f78]">{story.title || 'Untitled story'}</h3><p className="mt-3 line-clamp-3 text-sm leading-6 text-[#779198]">{story.content || 'A story waiting to be written.'}</p></button><div className="mt-auto flex items-center justify-between pt-6"><button onClick={() => onRead(story)} className="flex items-center text-sm font-semibold text-[#0a6f78]">Read story <ChevronRight size={16} /></button><div className="flex gap-1 opacity-0 transition group-hover:opacity-100"><button onClick={() => onEdit(story)} className="rounded-full p-2 text-[#779198] hover:bg-[#eff8f4] hover:text-[#0a6f78]" aria-label="Edit story"><PenLine size={15} /></button><button onClick={() => onDelete(story.id)} className="rounded-full p-2 text-[#779198] hover:bg-red-50 hover:text-red-600" aria-label="Delete story"><Trash2 size={15} /></button></div></div></article>)}</div>}</section>
  </main>
}

function Editor({ story, onBack, onSave }: { story?: Story; onBack: () => void; onSave: (data: Omit<Story, 'id' | 'published' | 'createdAt' | 'updatedAt'>, publish: boolean) => void }) {
  const [title, setTitle] = useState(story?.title || ''); const [category, setCategory] = useState(story?.category || categories[0]); const [content, setContent] = useState(story?.content || ''); const words = content.trim() ? content.trim().split(/\s+/).length : 0
  return <main className="mx-auto max-w-4xl px-5 py-10 lg:px-8"><button onClick={onBack} className="mb-10 flex items-center gap-2 text-sm font-medium text-[#779198] hover:text-[#0a6f78]"><ArrowLeft size={16} />Back to stories</button><div className="mb-10"><p className="mb-2 text-xs font-bold uppercase tracking-[.2em] text-[#e28b58]">{story ? 'Continue writing' : 'New story'}</p><h1 className="font-serif text-5xl tracking-tight">Put it into words.</h1></div><div className="rounded-3xl border border-[#dfebe6] bg-white p-5 shadow-[0_8px_30px_rgba(32,87,78,.05)] md:p-9"><label className="sr-only" htmlFor="story-title">Story title</label><input id="story-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Give your story a title..." className="w-full border-0 bg-transparent font-serif text-4xl outline-none placeholder:text-[#b8c7c5] md:text-5xl" /><div className="mt-7 flex flex-wrap items-center gap-3 border-b border-[#e7efec] pb-6"><label htmlFor="category" className="text-xs font-semibold uppercase tracking-widest text-[#9aaeb0]">Category</label><select id="category" value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-full border border-[#cfe3dd] bg-[#f4fbf7] px-4 py-2 text-sm font-medium text-[#0a6f78] outline-none">{categories.map((item) => <option key={item}>{item}</option>)}</select></div><label className="sr-only" htmlFor="story-content">Story content</label><textarea id="story-content" value={content} onChange={(e) => setContent(e.target.value)} placeholder="Start with a thought, a feeling, or a moment..." className="mt-7 min-h-[360px] w-full resize-y border-0 bg-transparent text-lg leading-8 text-[#385d66] outline-none placeholder:text-[#b8c7c5]" /><div className="flex items-center justify-between border-t border-[#e7efec] pt-5 text-xs text-[#9aaeb0]"><span>{words} {words === 1 ? 'word' : 'words'}</span><span>Saved on this device</span></div></div><div className="mt-5 flex flex-wrap justify-end gap-3"><button onClick={() => onSave({ title, category, content }, false)} className="rounded-full border border-[#cfe3dd] px-5 py-3 text-sm font-semibold text-[#0a6f78] hover:bg-[#eff8f4]">Save draft</button><button onClick={() => { if (!title.trim() || !content.trim()) return; onSave({ title, category, content }, true) }} className="rounded-full bg-[#0a6f78] px-6 py-3 text-sm font-semibold text-white shadow-md hover:bg-[#075963]">Publish story <Send size={15} className="ml-2 inline" /></button></div><p className="mt-4 text-right text-xs text-[#9aaeb0]">Your drafts and stories are stored locally in this browser.</p></main>
}

function Reader({ story, comments, onBack, onComment }: { story: Story; comments: Comment[]; onBack: () => void; onComment: (id: string, text: string) => void }) {
  const [text, setText] = useState('')
  return <main className="mx-auto max-w-3xl px-5 py-10 lg:px-8"><button onClick={onBack} className="mb-14 flex items-center gap-2 text-sm font-medium text-[#779198] hover:text-[#0a6f78]"><ArrowLeft size={16} />All stories</button><article><span className="rounded-full bg-[#e8f3ef] px-3 py-1 text-xs font-semibold text-[#0a6f78]">{story.category}</span><h1 className="mt-6 font-serif text-5xl leading-[1.05] tracking-tight md:text-7xl">{story.title}</h1><p className="mt-5 text-sm text-[#9aaeb0]">Published {new Date(story.updatedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p><div className="my-12 h-px bg-[#dce9e5]" /><div className="whitespace-pre-wrap text-lg leading-9 text-[#385d66]">{story.content}</div></article><section className="mt-20 border-t border-[#dce9e5] pt-10"><div className="flex items-end justify-between gap-4"><div><h2 className="font-serif text-3xl">Comments</h2><p className="mt-2 text-sm text-[#779198]">Share what this story made you think about.</p></div><span className="rounded-full bg-[#e8f3ef] px-3 py-1 text-xs font-semibold text-[#0a6f78]">{comments.length} {comments.length === 1 ? 'comment' : 'comments'}</span></div><form onSubmit={(e) => { e.preventDefault(); if (text.trim()) { onComment(story.id, text.trim()); setText('') } }} className="mt-6 flex flex-col gap-3"><label htmlFor="story-comment" className="sr-only">Your comment</label><textarea id="story-comment" value={text} onChange={(e) => setText(e.target.value)} placeholder="Add your perspective..." className="min-h-28 w-full resize-y rounded-2xl border border-[#cfe3dd] bg-white p-4 text-sm outline-none ring-[#0a6f78] focus:ring-2" /><button type="submit" className="self-end rounded-full bg-[#0a6f78] px-5 py-2.5 text-sm font-semibold text-white">Post comment</button></form>{comments.length === 0 ? <p className="mt-10 rounded-2xl border border-dashed border-[#cfe3dd] bg-[#f4fbf7] px-5 py-8 text-center text-sm text-[#779198]">Be the first to add a thoughtful response.</p> : <div className="mt-10 flex flex-col gap-4">{comments.map((comment) => <div key={comment.id} className="rounded-2xl border border-[#dfebe6] bg-white p-5 text-sm leading-6 text-[#52727a] shadow-[0_8px_30px_rgba(32,87,78,.04)]"><div className="flex items-center gap-3"><span className="flex size-8 items-center justify-center rounded-full bg-[#f3c99f] text-xs font-bold text-[#123d4a]">Y</span><span className="text-xs font-semibold text-[#0a6f78]">Reader</span><span className="text-xs text-[#9aaeb0]">{new Date(comment.createdAt).toLocaleDateString()}</span></div><p className="mt-3">{comment.text}</p></div>)}</div>}</section></main>
}
